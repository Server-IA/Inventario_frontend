#!/usr/bin/env node
/*
 * verificar-claves.mjs
 * Compara las traducciones de español e inglés y busca claves usadas con t("...")
 * que no existen o que apuntan a un grupo de claves en vez de a un texto.
 * Sin dependencias: solo Node 18+.
 *
 * Uso (desde la raíz del repo, o con --root):
 *   node <ruta-de-la-skill>/scripts/verificar-claves.mjs
 *   node <ruta-de-la-skill>/scripts/verificar-claves.mjs --dir src/components/Costos
 *   node <ruta-de-la-skill>/scripts/verificar-claves.mjs --root C:/ruta/al/repo --json
 *
 * Código de salida: 0 sin hallazgos, 1 con hallazgos, 2 si no pudo analizar.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const flatten = (obj, prefix = "", out = {}, groups = new Set()) => {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      groups.add(key);
      flatten(v, key, out, groups);
    } else {
      out[key] = v;
    }
  }
  return { out, groups };
};

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "__tests__" && e.name !== "locales" && e.name !== "node_modules") walk(p, out);
    } else if (/\.(jsx?|mjs|tsx?)$/.test(e.name) && !/\.(spec|test)\./.test(e.name)) {
      out.push(p);
    }
  }
  return out;
}

const KEY_RE = [
  /\bt\(\s*["'`]([a-zA-Z][\w-]*(?:\.[\w-]+)+)["'`]/g,
  /\b(?:titleKey|subtitleKey|headerKey|labelKey|placeholderKey)\s*[=:]\s*["']([a-zA-Z][\w-]*(?:\.[\w-]+)+)["']/g,
];

/**
 * Analiza las traducciones del repositorio.
 * @param {{root?: string, dir?: string}} opciones
 * @returns {object} resultado con las listas de hallazgos y `hayHallazgos`.
 */
export function analizar({ root = process.cwd(), dir = "src" } = {}) {
  const i18nPath = path.join(root, "src/i18n.js");
  if (!fs.existsSync(i18nPath)) throw new Error(`No se encontró ${i18nPath}. Ejecuta desde la raíz del repo o usa --root.`);
  const i18nSrc = fs.readFileSync(i18nPath, "utf8");
  const rel = (f) => path.relative(root, f).split(path.sep).join("/");

  // import esCostos from "./locales/es/costos.json";
  const imports = new Map();
  for (const m of i18nSrc.matchAll(/import\s+(\w+)\s+from\s+["'](\.\/locales\/(es|en)\/[^"']+\.json)["']/g)) {
    imports.set(m[1], { file: path.join(root, "src", m[2].slice(2)), lang: m[3] });
  }

  // resources: { es: { translation: { costos: esCostos, ... } }, en: {...} }
  const domainsFor = (lang) => {
    const block = i18nSrc.match(new RegExp(`\\b${lang}\\s*:\\s*\\{\\s*translation\\s*:\\s*\\{([\\s\\S]*?)\\}`));
    const map = new Map();
    if (!block) return map;
    for (const m of block[1].matchAll(/(\w+)\s*:\s*(\w+)/g)) {
      const imp = imports.get(m[2]);
      if (imp) map.set(m[1], imp.file);
    }
    return map;
  };

  const load = (lang) => {
    const keys = {};
    const groups = new Set();
    for (const [domain, file] of domainsFor(lang)) {
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      const r = flatten(data, domain);
      Object.assign(keys, r.out);
      r.groups.forEach((g) => groups.add(g));
    }
    return { keys, groups };
  };

  const es = load("es");
  const en = load("en");

  const soloEs = Object.keys(es.keys).filter((k) => !(k in en.keys)).sort();
  const soloEn = Object.keys(en.keys).filter((k) => !(k in es.keys)).sort();
  const vacias = [
    ...Object.entries(es.keys).filter(([, v]) => typeof v === "string" && v.trim() === "").map(([k]) => `es: ${k}`),
    ...Object.entries(en.keys).filter(([, v]) => typeof v === "string" && v.trim() === "").map(([k]) => `en: ${k}`),
  ].sort();

  const registrados = new Set([...imports.values()].map((x) => x.file));
  const sinRegistrar = [];
  for (const lang of ["es", "en"]) {
    const d = path.join(root, "src/locales", lang);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) {
      if (f.endsWith(".json") && !registrados.has(path.join(d, f))) sinRegistrar.push(rel(path.join(d, f)));
    }
  }
  sinRegistrar.sort();

  const usadas = new Map();
  for (const f of walk(path.resolve(root, dir))) {
    const code = fs.readFileSync(f, "utf8");
    for (const re of KEY_RE) {
      for (const m of code.matchAll(re)) {
        if (!usadas.has(m[1])) usadas.set(m[1], new Set());
        usadas.get(m[1]).add(rel(f));
      }
    }
  }

  // Una clave que apunta a un grupo (objeto) no es un texto: t() no devolvería un string.
  const ausentes = (dict) => [...usadas.keys()].filter((k) => !(k in dict.keys) && !dict.groups.has(k)).sort();
  const apuntanAGrupo = (dict) => [...usadas.keys()].filter((k) => dict.groups.has(k)).sort();
  const donde = (k) => [...usadas.get(k)].sort();

  const resultado = {
    claves: { es: Object.keys(es.keys).length, en: Object.keys(en.keys).length, usadas: usadas.size },
    soloEs,
    soloEn,
    vacias,
    sinRegistrar,
    faltanEs: ausentes(es).map((k) => ({ clave: k, archivos: donde(k) })),
    faltanEn: ausentes(en).map((k) => ({ clave: k, archivos: donde(k) })),
    apuntanAGrupo: [...new Set([...apuntanAGrupo(es), ...apuntanAGrupo(en)])].sort().map((k) => ({ clave: k, archivos: donde(k) })),
  };
  resultado.hayHallazgos = [
    resultado.soloEs,
    resultado.soloEn,
    resultado.vacias,
    resultado.sinRegistrar,
    resultado.faltanEs,
    resultado.faltanEn,
    resultado.apuntanAGrupo,
  ].some((l) => l.length > 0);
  return resultado;
}

const getArg = (args, n, d) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

export function main(args = process.argv.slice(2), log = console.log) {
  let r;
  try {
    r = analizar({ root: path.resolve(getArg(args, "--root", process.cwd())), dir: getArg(args, "--dir", "src") });
  } catch (e) {
    console.error(e.message);
    return 2;
  }
  if (args.includes("--json")) {
    log(JSON.stringify(r, null, 2));
    return r.hayHallazgos ? 1 : 0;
  }
  const out = (title, list, fmt = (x) => x) => {
    log(`${title} (${list.length})`);
    list.slice(0, 60).forEach((x) => log(`  - ${fmt(x)}`));
    if (list.length > 60) log(`  … y ${list.length - 60} más`);
    log("");
  };
  const conArchivos = (x) => `${x.clave}  ← ${x.archivos.join(", ")}`;
  log(`Claves: es=${r.claves.es} · en=${r.claves.en} · usadas=${r.claves.usadas}\n`);
  out("Solo en español (falta en inglés)", r.soloEs);
  out("Solo en inglés (falta en español)", r.soloEn);
  out("Valores vacíos", r.vacias);
  out("Archivos de locales sin registrar en src/i18n.js", r.sinRegistrar);
  out("Usadas en el código y ausentes en español", r.faltanEs, conArchivos);
  out("Usadas en el código y ausentes en inglés", r.faltanEn, conArchivos);
  out("Usadas en el código pero apuntan a un grupo de claves, no a un texto", r.apuntanAGrupo, conArchivos);
  return r.hayHallazgos ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main();
}
