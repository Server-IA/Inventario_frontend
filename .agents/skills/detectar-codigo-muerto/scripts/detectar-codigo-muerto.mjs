#!/usr/bin/env node
/*
 * detectar-codigo-muerto.mjs
 * Lista CANDIDATOS a código sin uso: archivos de src/ a los que ningún import llega
 * desde los puntos de entrada de la app. No borra nada y no garantiza que un archivo
 * sea seguro de borrar: cada candidato se revisa a mano (ver SKILL.md).
 * Sin dependencias: solo Node 18+.
 *
 * Uso (desde la raíz del repo, o con --root):
 *   node <ruta-de-la-skill>/scripts/detectar-codigo-muerto.mjs
 *   node <ruta-de-la-skill>/scripts/detectar-codigo-muerto.mjs --entry src/main.jsx,src/otro.jsx --json
 *
 * Código de salida: 0 al terminar el análisis (haya o no candidatos), 2 si no pudo analizar.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const CODE_EXT = [".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx"];
const ALL_EXT = [...CODE_EXT, ".json", ".css"];

const isTest = (f) =>
  /[\\/]__tests__[\\/]/.test(f) || /\.(spec|test)\.[cm]?[jt]sx?$/.test(f) || /test-setup\.[jt]s$/.test(f);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (ALL_EXT.includes(path.extname(e.name))) out.push(p);
  }
  return out;
}

/**
 * Quita comentarios // y /* *\/ sin tocar el contenido de cadenas ('', "", ``).
 * Así un import escrito en un comentario no cuenta como dependencia y una URL
 * dentro de una cadena ("http://...") no se corta.
 */
export function stripComments(code) {
  let out = "";
  let i = 0;
  let quote = null;
  while (i < code.length) {
    const c = code[i];
    const n = code[i + 1];
    if (quote) {
      out += c;
      if (c === "\\") {
        out += n ?? "";
        i += 2;
        continue;
      }
      if (c === quote) quote = null;
      i += 1;
      continue;
    }
    if (c === "'" || c === '"' || c === "`") {
      quote = c;
      out += c;
      i += 1;
      continue;
    }
    if (c === "/" && n === "/") {
      while (i < code.length && code[i] !== "\n") i += 1;
      continue;
    }
    if (c === "/" && n === "*") {
      const end = code.indexOf("*/", i + 2);
      const block = code.slice(i, end === -1 ? code.length : end + 2);
      out += block.replace(/[^\n]/g, " "); // conserva los saltos de línea
      i = end === -1 ? code.length : end + 2;
      continue;
    }
    out += c;
    i += 1;
  }
  return out;
}

const IMPORT_RE = [
  /\bimport\s+(?:[^'"`;]*?\s+from\s+)?["']([^"']+)["']/g,
  /\bexport\s+[^'"`;]*?\s+from\s+["']([^"']+)["']/g,
  /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
  /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g,
];

// import.meta.glob("./x/*.jsx") o import.meta.glob(["./a/*.js", "!./a/b.js"], {...})
const GLOB_RE = /\bimport\.meta\.glob(?:Eager)?\s*\(\s*(\[[^\]]*\]|["'][^"']+["'])/g;

export function specifiers(code) {
  const clean = stripComments(code);
  const found = new Set();
  for (const re of IMPORT_RE) for (const m of clean.matchAll(re)) found.add(m[1]);
  const globs = [];
  for (const m of clean.matchAll(GLOB_RE)) {
    for (const g of m[1].matchAll(/["']([^"']+)["']/g)) globs.push(g[1]);
  }
  return { imports: [...found], globs };
}

/** Convierte un patrón de import.meta.glob (*, **, {a,b}) en una expresión regular. */
export function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i += 1) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      re += ".*";
      i += 1;
      if (glob[i + 1] === "/") i += 1;
    } else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else if (c === "{") {
      const end = glob.indexOf("}", i);
      re += `(?:${glob.slice(i + 1, end).split(",").map((s) => s.replace(/[.+^$()|[\]\\]/g, "\\$&")).join("|")})`;
      i = end;
    } else re += c.replace(/[.+^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

// Quita sufijos de Vite como ?raw, ?url, ?inline, ?worker y el hash.
const stripQuery = (spec) => spec.replace(/[?#].*$/, "");

export function resolveSpec(fromFile, spec, srcDir) {
  const s = stripQuery(spec);
  let base;
  if (s.startsWith("@/")) base = path.join(srcDir, s.slice(2));
  else if (s.startsWith(".")) base = path.resolve(path.dirname(fromFile), s);
  else return null; // paquete npm o recurso de public/ (/images/...)
  const candidates = [base, ...ALL_EXT.map((x) => base + x), ...CODE_EXT.map((x) => path.join(base, "index" + x))];
  return candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) || null;
}

function resolveGlob(fromFile, pattern, srcDir, allFiles) {
  const negated = pattern.startsWith("!");
  const p = negated ? pattern.slice(1) : pattern;
  let absPattern;
  if (p.startsWith("@/")) absPattern = path.join(srcDir, p.slice(2));
  else if (p.startsWith("/")) absPattern = path.join(path.dirname(srcDir), p.slice(1));
  else absPattern = path.resolve(path.dirname(fromFile), p);
  const re = globToRegExp(absPattern.split(path.sep).join("/"));
  const matches = allFiles.filter((f) => re.test(f.split(path.sep).join("/")));
  return { negated, matches };
}

/**
 * Analiza el repositorio y devuelve los candidatos.
 * @param {{root?: string, entries?: string[]}} opciones
 */
export function analizar({ root = process.cwd(), entries = ["src/main.jsx"] } = {}) {
  const srcDir = path.join(root, "src");
  const entryFiles = entries.map((e) => path.resolve(root, e.trim()));
  for (const e of entryFiles) {
    if (!fs.existsSync(e)) throw new Error(`No existe el punto de entrada: ${path.relative(root, e)}`);
  }
  const allFiles = walk(srcDir);
  const appFiles = allFiles.filter((f) => !isTest(f));
  const testFiles = allFiles.filter(isTest);
  const rel = (f) => path.relative(root, f).split(path.sep).join("/");

  const reach = (starts) => {
    const seen = new Set();
    const stack = [...starts];
    while (stack.length) {
      const f = stack.pop();
      if (seen.has(f) || !fs.existsSync(f)) continue;
      seen.add(f);
      if (!CODE_EXT.includes(path.extname(f))) continue;
      const { imports, globs } = specifiers(fs.readFileSync(f, "utf8"));
      for (const s of imports) {
        const r = resolveSpec(f, s, srcDir);
        if (r && !seen.has(r)) stack.push(r);
      }
      const included = new Set();
      const excluded = new Set();
      for (const g of globs) {
        const { negated, matches } = resolveGlob(f, g, srcDir, allFiles);
        matches.forEach((m) => (negated ? excluded : included).add(m));
      }
      for (const m of included) if (!excluded.has(m) && !seen.has(m)) stack.push(m);
    }
    return seen;
  };

  const fromApp = reach(entryFiles);
  const fromTests = reach(testFiles);
  const noAlcanzados = appFiles.filter((f) => !fromApp.has(f));

  const pruebasConImportsRotos = [];
  for (const t of testFiles) {
    for (const s of specifiers(fs.readFileSync(t, "utf8")).imports) {
      if ((s.startsWith(".") || s.startsWith("@/")) && !resolveSpec(t, s, srcDir)) {
        pruebasConImportsRotos.push(`${rel(t)} -> ${s}`);
      }
    }
  }

  return {
    nota: "Son candidatos para revisión, no archivos seguros para borrar. Confirmar cada uno antes de eliminar.",
    entradas: entryFiles.map(rel),
    archivosAnalizados: appFiles.length,
    alcanzables: [...fromApp].filter((f) => !isTest(f)).length,
    candidatosSinImports: noAlcanzados.filter((f) => !fromTests.has(f)).map(rel).sort(),
    candidatosSoloPruebas: noAlcanzados.filter((f) => fromTests.has(f)).map(rel).sort(),
    pruebasConImportsRotos: pruebasConImportsRotos.sort(),
  };
}

const getArg = (args, n, d) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

export function main(args = process.argv.slice(2), log = console.log) {
  let r;
  try {
    r = analizar({
      root: path.resolve(getArg(args, "--root", process.cwd())),
      entries: getArg(args, "--entry", "src/main.jsx").split(","),
    });
  } catch (e) {
    console.error(e.message);
    return 2;
  }
  if (args.includes("--json")) {
    log(JSON.stringify(r, null, 2));
    return 0;
  }
  log(`Entradas: ${r.entradas.join(", ")}`);
  log(`Archivos de app analizados: ${r.archivosAnalizados} · alcanzables: ${r.alcanzables}\n`);
  const block = (title, list) => {
    log(`${title} (${list.length})`);
    list.forEach((x) => log(`  - ${x}`));
    log("");
  };
  block("Candidatos para revisión: ningún import los alcanza", r.candidatosSinImports);
  block("Candidatos para revisión: solo los importan pruebas", r.candidatosSoloPruebas);
  block("Pruebas que importan archivos inexistentes", r.pruebasConImportsRotos);
  log(r.nota);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main();
}
