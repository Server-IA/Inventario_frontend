#!/usr/bin/env node
/*
 * revisar-cambios.mjs
 * Preflight del developer: chequeos mecánicos de una rama frente a su base, según la
 * guía técnica del frontend, ANTES de pedir revisión. No aprueba nada ni reemplaza la
 * revisión de QA. Sin dependencias: solo Node 18+ y git (gh es opcional).
 *
 * Uso (desde la raíz del repo, o con --root):
 *   Tarea independiente (nace de develop, PR a test):
 *     node <ruta-de-la-skill>/scripts/revisar-cambios.mjs --base origin/test --desde origin/develop
 *   Tarea dependiente (nace de la rama padre, PR a la rama padre):
 *     node <ruta-de-la-skill>/scripts/revisar-cambios.mjs --base origin/<rama-padre>
 *   Revisar una rama remota sin cambiarse a ella:
 *     node <ruta-de-la-skill>/scripts/revisar-cambios.mjs --base origin/test --desde origin/develop --head origin/<rama> --json
 *
 * --base  rama destino del PR. Se usa para comprobar que la rama esté actualizada.
 * --desde rama de la que nació el trabajo. Se usa para calcular los cambios. Si se omite,
 *         se usa --base.
 * Sin --base, intenta leer la base real del PR de la rama actual con `gh pr view`.
 * Si no puede determinar el rango de forma inequívoca (por ejemplo, varias bases de
 * merge), se detiene y pide los datos que faltan.
 *
 * Código de salida: 0 sin errores, 1 con errores, 2 si no pudo analizar.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export class NoAnalizable extends Error {}

const AYUDA_BASE = [
  "Indica el rango según el tipo de tarea:",
  "  - Tarea independiente: la rama nace de develop y el PR apunta a test",
  "      --base origin/test --desde origin/develop",
  "  - Tarea dependiente: la rama nace de la rama padre y el PR apunta a ella",
  "      --base origin/<rama-padre>",
  "Si el PR ya existe, --base debe ser la base que muestra GitHub para ese PR.",
].join("\n");

const CODE_RE = /\.(jsx?|mjs|cjs|tsx?)$/;
const IGNORADOS_RE = /^(node_modules|dist|docs|coverage)\//;
// URLs que no son endpoints: espacios de nombres XML/SVG y similares.
const URL_PERMITIDAS_RE = /^https?:\/\/(www\.)?w3\.org\//;

// Secuencias típicas de UTF-8 leído como Latin-1 (una "ó" que aparece como dos caracteres raros).
// Escritas con escapes para que este archivo no se detecte a sí mismo.
const MOJIBAKE_RE = /\u00C3[\u00A1-\u00BF]|\u00C3\u00B1|\u00C3\u2018|\u00C2\u00BF|\u00C2\u00A1/;

const isTest = (f) => /__tests__|\.(spec|test)\.|^tests\//.test(f);

function makeGit(root) {
  return (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}

/** Intenta leer la base y el HEAD del PR de la rama actual con gh. Devuelve null si no hay gh o PR. */
export function leerPrConGh(root) {
  try {
    const out = execFileSync("gh", ["pr", "view", "--json", "baseRefName,headRefOid,number"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const pr = JSON.parse(out);
    return pr && pr.baseRefName ? pr : null;
  } catch {
    return null;
  }
}

/**
 * Determina el rango a revisar. Lanza NoAnalizable si la base no es inequívoca.
 */
export function resolverRango({ git, base, desde, head, leerPr }) {
  const avisos = [];
  let baseRef = base;
  let pr = null;
  if (!baseRef) {
    pr = leerPr();
    if (!pr) throw new NoAnalizable(`No se pudo determinar la base del PR.\n${AYUDA_BASE}`);
    baseRef = `origin/${pr.baseRefName}`;
  }
  const origenRef = desde || baseRef;
  for (const ref of new Set([baseRef, origenRef])) {
    try {
      git("rev-parse", "--verify", `${ref}^{commit}`);
    } catch {
      throw new NoAnalizable(`La rama ${ref} no existe en este repo. ¿Falta git fetch?\n${AYUDA_BASE}`);
    }
  }
  const headRef = head || "HEAD";
  let bases;
  try {
    bases = git("merge-base", "--all", origenRef, headRef).trim().split("\n").filter(Boolean);
  } catch {
    throw new NoAnalizable(`No hay historia común entre ${origenRef} y ${headRef}.\n${AYUDA_BASE}`);
  }
  if (bases.length !== 1) {
    const sugerencia = desde ? "" : "\nSi la rama nació de otra rama (por ejemplo develop), indícala con --desde.";
    throw new NoAnalizable(`Hay ${bases.length} bases de merge posibles entre ${origenRef} y ${headRef}; no se elige una en silencio.${sugerencia}\n${AYUDA_BASE}`);
  }
  if (pr && !head) {
    const local = git("rev-parse", "HEAD").trim();
    if (local !== pr.headRefOid) {
      avisos.push(`La rama local (${local.slice(0, 8)}) no coincide con el HEAD del PR #${pr.number} (${pr.headRefOid.slice(0, 8)}). Haz pull o push antes de revisar.`);
    }
  }
  const atrasados = Number(git("rev-list", "--count", `${headRef}..${baseRef}`).trim());
  if (atrasados > 0) {
    avisos.push(`La rama no está actualizada: ${baseRef} tiene ${atrasados} commit(s) que no están en la rama. Actualiza con un merge commit desde ${baseRef} antes de entregar.`);
  }
  return { baseRef, origenRef, headRef: head || null, mergeBase: bases[0], pr, avisos };
}

const parseNumstat = (txt) =>
  txt
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const [a, d, ...f] = l.split("\t");
      return { add: a, del: d, file: f.join("\t") };
    });

/**
 * Corre los chequeos mecánicos.
 * @param {{root?: string, base?: string, head?: string, leerPr?: Function, hoy?: string}} opciones
 */
export function analizar({ root = process.cwd(), base, desde, head, leerPr = () => leerPrConGh(root), hoy = new Date().toISOString().slice(0, 10) } = {}) {
  const git = makeGit(root);
  const rango = resolverRango({ git, base, desde, head, leerPr });
  const range = rango.headRef ? [rango.mergeBase, rango.headRef] : [rango.mergeBase];

  const hallazgos = [];
  const add = (nivel, archivo, regla, detalle) => hallazgos.push({ nivel, archivo, regla, detalle });
  rango.avisos.forEach((a) => add("aviso", "(rama)", "base", a));

  const stat = parseNumstat(git("diff", "--numstat", ...range));
  const statNoCr = new Map(parseNumstat(git("diff", "--numstat", "--ignore-cr-at-eol", ...range)).map((x) => [x.file, x]));
  const untracked = rango.headRef ? [] : git("ls-files", "--others", "--exclude-standard").trim().split("\n").filter(Boolean);
  const deleted = new Set(git("diff", "--name-only", "--diff-filter=D", ...range).trim().split("\n").filter(Boolean));

  const onlyEol = [];
  const real = [...untracked];
  for (const s of stat) {
    const n = statNoCr.get(s.file);
    if (!n || (n.add === "0" && n.del === "0")) onlyEol.push(s.file);
    else real.push(s.file);
  }
  if (onlyEol.length) {
    add("error", `${onlyEol.length} archivo(s)`, "solo-saltos-de-linea", `Solo cambian finales de línea (CRLF/LF): ${onlyEol.slice(0, 8).join(", ")}${onlyEol.length > 8 ? "…" : ""}. Descartarlos antes del commit.`);
  }

  for (const f of real) {
    if (/^docs\//.test(f)) add("error", f, "docs-generado", "docs/ es JSDoc generado; no se versiona a mano.");
    if (/(^|\/)\.env(\.|$)/.test(f) && !/example/.test(f)) add("error", f, "secretos", "Archivo .env en el cambio. Nunca subir variables de entorno.");
    if (f === "package.json" || f === "package-lock.json") add("aviso", f, "dependencias", "Cambia la configuración del paquete: si se agregan o actualizan dependencias, justificarlo en el PR.");
  }

  // Se revisa todo el código cambiado (también scripts y pruebas), no solo src/.
  const codeFiles = real.filter((f) => CODE_RE.test(f) && !IGNORADOS_RE.test(f) && !deleted.has(f));

  for (const f of codeFiles) {
    const esSrc = f.startsWith("src/");
    const isUntracked = untracked.includes(f);
    const diff = isUntracked ? "" : git("diff", "--ignore-cr-at-eol", "-U0", ...range, "--", f);
    const added = isUntracked
      ? fs.readFileSync(path.join(root, f), "utf8").split("\n")
      : diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
    const isNew = isUntracked || /^new file mode/m.test(diff);

    // Encabezado de control de cambios: regla de la guía para el código de la app (src/).
    if (esSrc && !isTest(f)) {
      const hasHeaderRow = added.some((l) => /^\s*\|\s*\d{4}-\d{2}-\d{2}\s*\|/.test(l));
      if (isNew && !added.some((l) => /CONTROL DE CAMBIOS/.test(l))) add("error", f, "encabezado", "Archivo nuevo sin encabezado de control de cambios.");
      else if (!isNew && !hasHeaderRow) add("aviso", f, "encabezado", "No se agregó fila al control de cambios del encabezado.");
    }

    added.forEach((l) => {
      const t = l.trim();
      const esComentario = /^(\*|\/\/|\/\*)/.test(t);
      if (esSrc && !isTest(f) && !/axiosConfig\.js$/.test(f) && /from\s+["']axios["']/.test(t)) {
        add("error", f, "http", "Importa axios directo. Usar axiosConfig.");
      }
      if (!isTest(f) && !esComentario) {
        if (/SiteProps\.url|https?:\/\/(localhost|127\.0\.0\.1|\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/.test(t)) {
          add("error", f, "http", `URL local o IP escrita en el código: ${t.slice(0, 90)}`);
        } else {
          for (const m of t.matchAll(/https?:\/\/[^\s'"`)<>]+/g)) {
            if (!URL_PERMITIDAS_RE.test(m[0])) {
              add("aviso", f, "http", `URL escrita en el código (${m[0]}). Si es un backend o servicio, debe venir de una variable de entorno.`);
            }
          }
        }
      }
      if (/^\s*\|\s*\d{4}-\d{2}-\d{2}\s*\|.*\b(OpenAI|ChatGPT|Copilot|Claude|Gemini|IA)\b/i.test(t)) {
        add("error", f, "encabezado", `Autor del control de cambios es una herramienta de IA: ${t.slice(0, 90)}`);
      }
      if (esSrc && /style=\{\{/.test(t)) add("aviso", f, "estilos", `style en línea; usar sx: ${t.slice(0, 90)}`);
      if (esSrc && !esComentario && /#[0-9a-fA-F]{3,8}\b|\bgrey\[\d+\]|rgba?\(/.test(t)) add("aviso", f, "estilos", `Color fijo; usar tokens del tema: ${t.slice(0, 90)}`);
      if (MOJIBAKE_RE.test(t)) add("error", f, "codificacion", `Tildes dañadas (mojibake): ${t.slice(0, 90)}`);
      if (esSrc && /console\.log\(/.test(t)) add("aviso", f, "residuos", `console.log agregado: ${t.slice(0, 90)}`);
      if (/(\/\/|\/\*)\s*eslint-disable/.test(t)) add("aviso", f, "lint", `Supresión de ESLint agregada: ${t.slice(0, 90)}`);
      if (esSrc && /\.jsx$/.test(f) && !isTest(f)) {
        const txt = t.match(/>\s*([A-Za-zÁÉÍÓÚÑáéíóúñ¿¡][^<>{}]{2,})\s*</);
        const attr = t.match(/\b(label|placeholder|title|helperText|aria-label)=["']([^"']{2,})["']/);
        if (txt) add("revisar", f, "i18n", `Posible texto sin t(): "${txt[1].trim().slice(0, 60)}"`);
        if (attr) add("revisar", f, "i18n", `Posible atributo sin t(): ${attr[1]}="${attr[2].slice(0, 60)}"`);
      }
    });
  }

  const cambiosSrc = codeFiles.filter((f) => f.startsWith("src/") && !isTest(f));
  const pruebas = real.filter((f) => isTest(f) || /^tests\//.test(f));
  if (cambiosSrc.length && !pruebas.length) add("aviso", "(rama)", "pruebas", "Cambia código de src/ pero ninguna prueba. Confirmar si el cambio necesita prueba.");

  const locales = real.filter((f) => /^src\/locales\/(es|en)\//.test(f));
  const esL = locales.filter((f) => f.includes("/es/")).map((f) => f.split("/").pop());
  const enL = locales.filter((f) => f.includes("/en/")).map((f) => f.split("/").pop());
  for (const n of esL) if (!enL.includes(n)) add("aviso", `src/locales/en/${n}`, "i18n", "Cambió el archivo en español pero no el de inglés.");
  for (const n of enL) if (!esL.includes(n)) add("aviso", `src/locales/es/${n}`, "i18n", "Cambió el archivo en inglés pero no el de español.");

  const orden = { error: 0, aviso: 1, revisar: 2 };
  hallazgos.sort((a, b) => orden[a.nivel] - orden[b.nivel] || a.archivo.localeCompare(b.archivo));

  return {
    tipo: "preflight del developer (no reemplaza la revisión de QA)",
    fecha: hoy,
    base: rango.baseRef,
    desde: rango.origenRef,
    head: rango.headRef || "árbol de trabajo",
    pr: rango.pr ? rango.pr.number : null,
    archivosConCambiosReales: real.length,
    archivosSoloSaltosDeLinea: onlyEol.length,
    errores: hallazgos.filter((h) => h.nivel === "error").length,
    avisos: hallazgos.filter((h) => h.nivel === "aviso").length,
    aRevisar: hallazgos.filter((h) => h.nivel === "revisar").length,
    hallazgos,
  };
}

const getArg = (args, n, d) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

export function main(args = process.argv.slice(2), log = console.log) {
  let r;
  try {
    r = analizar({ root: path.resolve(getArg(args, "--root", process.cwd())), base: getArg(args, "--base", null), desde: getArg(args, "--desde", null), head: getArg(args, "--head", null) });
  } catch (e) {
    console.error(e instanceof NoAnalizable ? e.message : `No se pudo analizar: ${e.message}`);
    return 2;
  }
  if (args.includes("--json")) {
    log(JSON.stringify(r, null, 2));
    return r.errores ? 1 : 0;
  }
  log(`Preflight del developer (no reemplaza la revisión de QA) · ${r.fecha}`);
  log(`Destino del PR: ${r.base}${r.pr ? ` (PR #${r.pr})` : ""} · Cambios desde: ${r.desde} · Head: ${r.head}`);
  log(`Cambios reales: ${r.archivosConCambiosReales} archivo(s) · solo saltos de línea: ${r.archivosSoloSaltosDeLinea}`);
  log(`Errores: ${r.errores} · Avisos: ${r.avisos} · A revisar: ${r.aRevisar}\n`);
  for (const h of r.hallazgos) log(`[${h.nivel.toUpperCase()}] ${h.archivo} · ${h.regla}\n    ${h.detalle}`);
  if (!r.hallazgos.length) log("Sin hallazgos mecánicos. Falta la revisión de criterio (ver SKILL.md).");
  return r.errores ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main();
}
