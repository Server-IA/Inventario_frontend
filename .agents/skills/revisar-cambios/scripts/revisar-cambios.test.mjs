// Pruebas de revisar-cambios.mjs con repositorios git temporales. Correr con: npm run test:skills
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { analizar, main, NoAnalizable } from "./revisar-cambios.mjs";

const silencio = () => {};
const sinPr = () => null;

function repo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "revisar-cambios-"));
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  git("init", "-q", "-b", "develop");
  git("config", "user.email", "qa@example.com");
  git("config", "user.name", "QA");
  git("config", "core.autocrlf", "false");
  const w = (rel, txt) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), txt);
  };
  const commit = (msg) => {
    git("add", "-A");
    git("commit", "-q", "-m", msg);
  };
  return { root, git, w, commit };
}

const HEADER = [
  "/*==========",
  " CONTROL DE CAMBIOS",
  " | 2026-12-01 | 0.4.0   | Persona Real         | Creación.                   |",
  "==========*/",
].join("\n");

/** Repo con develop y una rama feature que nace de develop. */
function repoConFeature() {
  const r = repo();
  r.w("src/components/Base.jsx", `${HEADER}\nexport default 1;\n`);
  r.commit("base");
  r.git("checkout", "-q", "-b", "feature");
  return r;
}

test("sin --base y sin PR: no adivina la base (exit 2)", () => {
  const { root } = repoConFeature();
  assert.throws(() => analizar({ root, leerPr: sinPr }), NoAnalizable);
});

test("base inexistente: se detiene", () => {
  const { root } = repoConFeature();
  assert.throws(() => analizar({ root, base: "origin/no-existe", leerPr: sinPr }), /no existe/);
});

test("varias bases de merge: se detiene; con --desde se resuelve", () => {
  const r = repo();
  r.w("a.txt", "a");
  r.commit("A");
  r.git("branch", "test");
  r.w("x.txt", "x");
  r.commit("X1 en develop");
  r.git("checkout", "-q", "test");
  r.w("y.txt", "y");
  r.commit("Y1 en test");
  r.git("checkout", "-q", "develop");
  r.git("merge", "-q", "--no-ff", "--no-edit", "test");
  r.git("checkout", "-q", "test");
  r.git("merge", "-q", "--no-ff", "--no-edit", "develop~1");
  r.git("checkout", "-q", "-b", "feature", "develop");
  r.w("src/components/Nuevo.jsx", `${HEADER}\nexport default 2;\n`);
  r.commit("feature");
  const bases = r.git("merge-base", "--all", "test", "HEAD").trim().split("\n");
  assert.equal(bases.length, 2, "el fixture debe tener dos bases de merge");
  assert.throws(() => analizar({ root: r.root, base: "test", leerPr: sinPr }), /bases de merge posibles/);
  const res = analizar({ root: r.root, base: "test", desde: "develop", leerPr: sinPr });
  assert.equal(res.archivosConCambiosReales, 1);
});

test("lee la base real del PR cuando no se pasa --base", () => {
  const r = repoConFeature();
  r.w("src/components/Base.jsx", `${HEADER}\n | 2026-12-02 | 0.4.0   | Persona Real         | Cambio.                     |\nexport default 3;\n`);
  r.commit("cambio");
  r.git("update-ref", "refs/remotes/origin/develop", "develop");
  const head = r.git("rev-parse", "HEAD").trim();
  const res = analizar({ root: r.root, leerPr: () => ({ baseRefName: "develop", headRefOid: head, number: 7 }) });
  assert.equal(res.pr, 7);
  assert.equal(res.base, "origin/develop");
  assert.ok(!res.hallazgos.some((h) => h.regla === "base"), "HEAD coincide y está al día");
  const otro = analizar({ root: r.root, leerPr: () => ({ baseRefName: "develop", headRefOid: "0".repeat(40), number: 7 }) });
  assert.ok(otro.hallazgos.some((h) => h.regla === "base" && /no coincide con el HEAD del PR/.test(h.detalle)));
});

test("avisa si la rama está desactualizada respecto a la base", () => {
  const r = repoConFeature();
  r.w("src/components/Base.jsx", `${HEADER}\n | 2026-12-02 | 0.4.0   | Persona Real         | Cambio.                     |\nexport default 3;\n`);
  r.commit("cambio");
  r.git("checkout", "-q", "develop");
  r.w("otro.txt", "nuevo en develop");
  r.commit("avance en develop");
  r.git("checkout", "-q", "feature");
  const res = analizar({ root: r.root, base: "develop", leerPr: sinPr });
  const base = res.hallazgos.filter((h) => h.regla === "base");
  assert.equal(base.length, 1);
  assert.match(base[0].detalle, /no está actualizada/);
});

test("chequeos de contenido en src/: encabezado, URLs, IP, mojibake, autor IA", () => {
  const r = repoConFeature();
  r.w(
    "src/components/SinEncabezado.jsx",
    [
      'const api = "https://api.ejemplo.com/v1";',
      'const local = "http://localhost:8080";',
      'const svg = "http://www.w3.org/2000/svg";',
      `const roto = "M${"\u00C3\u00B3"}dulo";`,
    ].join("\n")
  );
  r.w("src/components/Base.jsx", `${HEADER}\n | 2026-12-02 | 0.4.0   | Claude               | Cambio.                     |\nexport default 4;\n`);
  const res = analizar({ root: r.root, base: "develop", leerPr: sinPr });
  const reglas = (nivel) => res.hallazgos.filter((h) => h.nivel === nivel).map((h) => `${h.archivo}:${h.regla}`);
  assert.ok(reglas("error").includes("src/components/SinEncabezado.jsx:encabezado"));
  assert.ok(reglas("error").includes("src/components/SinEncabezado.jsx:http"), "localhost debe ser error");
  assert.ok(reglas("error").includes("src/components/SinEncabezado.jsx:codificacion"));
  assert.ok(reglas("error").includes("src/components/Base.jsx:encabezado"), "autor IA debe ser error");
  const urls = res.hallazgos.filter((h) => h.nivel === "aviso" && h.regla === "http").map((h) => h.detalle);
  assert.ok(urls.some((d) => d.includes("https://api.ejemplo.com/v1")), "dominio normal debe avisarse");
  assert.ok(!urls.some((d) => d.includes("w3.org")), "el espacio de nombres SVG no es un endpoint");
});

test("también revisa código fuera de src/ (scripts de las skills)", () => {
  const r = repoConFeature();
  // El comentario de supresión se arma por partes para que este archivo no se detecte a sí mismo.
  r.w(".agents/skills/x/scripts/x.mjs", `fetch("https://servicio.externo.com/api"); // eslint-${"disable"}-line\n`);
  const res = analizar({ root: r.root, base: "develop", leerPr: sinPr });
  const fuera = res.hallazgos.filter((h) => h.archivo === ".agents/skills/x/scripts/x.mjs").map((h) => h.regla);
  assert.ok(fuera.includes("http"));
  assert.ok(fuera.includes("lint"));
  assert.ok(!fuera.includes("encabezado"), "el encabezado de control de cambios es regla de src/");
});

test("cambio de solo saltos de línea: error", () => {
  const r = repoConFeature();
  r.w("src/components/Base.jsx", `${HEADER}\nexport default 1;\n`.replace(/\n/g, "\r\n"));
  const res = analizar({ root: r.root, base: "develop", leerPr: sinPr });
  assert.ok(res.hallazgos.some((h) => h.regla === "solo-saltos-de-linea" && h.nivel === "error"));
});

test("un archivo borrado no pide encabezado", () => {
  const r = repoConFeature();
  r.git("rm", "-q", "src/components/Base.jsx");
  const res = analizar({ root: r.root, base: "develop", leerPr: sinPr });
  assert.equal(res.errores, 0);
});

test("códigos de salida: 0 sin errores, 1 con errores, 2 sin rango", () => {
  const r = repoConFeature();
  r.w("README.md", "documentación");
  assert.equal(main(["--root", r.root, "--base", "develop"], silencio), 0);
  r.w("src/components/Nuevo.jsx", "export default 5;\n");
  assert.equal(main(["--root", r.root, "--base", "develop"], silencio), 1);
  const errOriginal = console.error;
  console.error = silencio;
  try {
    assert.equal(main(["--root", r.root, "--base", "no-existe"], silencio), 2);
  } finally {
    console.error = errOriginal;
  }
});

test("la salida se presenta como preflight, no como aprobación de QA", () => {
  const r = repoConFeature();
  const lineas = [];
  main(["--root", r.root, "--base", "develop"], (l) => lineas.push(l));
  assert.match(lineas.join("\n"), /Preflight del developer \(no reemplaza la revisión de QA\)/);
});
