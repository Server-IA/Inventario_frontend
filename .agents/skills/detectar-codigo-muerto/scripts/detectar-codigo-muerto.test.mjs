// Pruebas de detectar-codigo-muerto.mjs con fixtures temporales. Correr con: npm run test:skills
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { analizar, main, stripComments, globToRegExp } from "./detectar-codigo-muerto.mjs";

function fixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "codigo-muerto-"));
  for (const [rel, txt] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), txt);
  }
  return root;
}

const silencio = () => {};

test("archivo sin imports es candidato; el importado no", () => {
  const root = fixture({
    "src/main.jsx": 'import A from "./A.jsx";',
    "src/A.jsx": "export default 1;",
    "src/Huerfano.jsx": "export default 2;",
  });
  const r = analizar({ root });
  assert.deepEqual(r.candidatosSinImports, ["src/Huerfano.jsx"]);
});

test("sufijos de Vite (?raw, ?url, ?inline) no generan falsos candidatos", () => {
  const root = fixture({
    "src/main.jsx": [
      'import estilos from "./estilos.css?inline";',
      'import datos from "./datos.json?raw";',
      'import url from "./Worker.js?url";',
      'const Lazy = () => import("./Lazy.jsx?import");',
    ].join("\n"),
    "src/estilos.css": "",
    "src/datos.json": "{}",
    "src/Worker.js": "",
    "src/Lazy.jsx": "",
  });
  assert.deepEqual(analizar({ root }).candidatosSinImports, []);
});

test("import.meta.glob cuenta como uso y respeta exclusiones", () => {
  const root = fixture({
    "src/main.jsx": 'const mods = import.meta.glob(["./modulos/*.jsx", "!./modulos/Excluido.jsx"], { eager: true });',
    "src/modulos/Uno.jsx": "",
    "src/modulos/Dos.jsx": "",
    "src/modulos/Excluido.jsx": "",
  });
  assert.deepEqual(analizar({ root }).candidatosSinImports, ["src/modulos/Excluido.jsx"]);
});

test("import.meta.glob con ** y alias @/", () => {
  const root = fixture({
    "src/main.jsx": 'import.meta.glob("@/features/**/*.jsx");',
    "src/features/a/Pantalla.jsx": "",
    "src/features/a/b/Otra.jsx": "",
  });
  assert.deepEqual(analizar({ root }).candidatosSinImports, []);
});

test("imports dentro de comentarios no cuentan como dependencias", () => {
  const root = fixture({
    "src/main.jsx": [
      '// import Linea from "./Linea.jsx";',
      'const x = 1; // import Final from "./Final.jsx";',
      '/* import Bloque from "./Bloque.jsx"; */',
      "{/* import Jsx from './Jsx.jsx' */}",
    ].join("\n"),
    "src/Linea.jsx": "",
    "src/Final.jsx": "",
    "src/Bloque.jsx": "",
    "src/Jsx.jsx": "",
  });
  assert.deepEqual(analizar({ root }).candidatosSinImports, ["src/Bloque.jsx", "src/Final.jsx", "src/Jsx.jsx", "src/Linea.jsx"]);
});

test("una URL dentro de una cadena no corta el resto de la línea", () => {
  const root = fixture({
    "src/main.jsx": 'const u = "http://ejemplo.com//x"; import A from "./A.jsx";',
    "src/A.jsx": "",
  });
  assert.deepEqual(analizar({ root }).candidatosSinImports, []);
});

test("archivo usado solo por pruebas e import roto en pruebas", () => {
  const root = fixture({
    "src/main.jsx": "",
    "src/Solo.jsx": "",
    "src/__tests__/Solo.spec.jsx": 'import S from "../Solo.jsx"; import X from "../NoExiste.jsx";',
  });
  const r = analizar({ root });
  assert.deepEqual(r.candidatosSinImports, []);
  assert.deepEqual(r.candidatosSoloPruebas, ["src/Solo.jsx"]);
  assert.deepEqual(r.pruebasConImportsRotos, ["src/__tests__/Solo.spec.jsx -> ../NoExiste.jsx"]);
});

test("la salida habla de candidatos, nunca de archivos seguros para borrar", () => {
  const root = fixture({ "src/main.jsx": "", "src/X.jsx": "" });
  const lineas = [];
  assert.equal(main(["--root", root], (l) => lineas.push(l)), 0);
  const texto = lineas.join("\n");
  assert.match(texto, /Candidatos para revisión/);
  assert.match(texto, /no archivos seguros para borrar/);
  assert.doesNotMatch(texto, /Sin uso:/);
});

test("punto de entrada inexistente: exit 2", () => {
  const root = fixture({ "src/A.jsx": "" });
  const errOriginal = console.error;
  console.error = silencio;
  try {
    assert.equal(main(["--root", root], silencio), 2);
  } finally {
    console.error = errOriginal;
  }
});

test("stripComments conserva cadenas y saltos de línea", () => {
  assert.equal(stripComments('a("//no") // si'), 'a("//no") ');
  assert.equal(stripComments("x /* uno\ndos */ y").split("\n").length, 2);
  assert.equal(stripComments("`${'/*'}` z"), "`${'/*'}` z");
});

test("globToRegExp", () => {
  assert.ok(globToRegExp("/r/src/*.jsx").test("/r/src/A.jsx"));
  assert.ok(!globToRegExp("/r/src/*.jsx").test("/r/src/sub/A.jsx"));
  assert.ok(globToRegExp("/r/src/**/*.jsx").test("/r/src/sub/a/A.jsx"));
  assert.ok(globToRegExp("/r/src/*.{js,jsx}").test("/r/src/A.js"));
});
