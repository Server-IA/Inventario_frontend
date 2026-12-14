// Pruebas de verificar-claves.mjs con fixtures temporales. Correr con: npm run test:skills
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { analizar, main } from "./verificar-claves.mjs";

const I18N = `
import i18n from "i18next";
import esDemo from "./locales/es/demo.json";
import enDemo from "./locales/en/demo.json";
i18n.init({
  resources: {
    es: { translation: { demo: esDemo } },
    en: { translation: { demo: enDemo } },
  },
});
`;

function fixture({ es, en, codigo = 't("demo.title")', extra = {} }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "verificar-claves-"));
  const w = (rel, txt) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), txt);
  };
  w("src/i18n.js", I18N);
  w("src/locales/es/demo.json", JSON.stringify(es));
  w("src/locales/en/demo.json", JSON.stringify(en));
  w("src/components/Demo.jsx", `export default function Demo({ t }) { return ${codigo}; }`);
  for (const [rel, txt] of Object.entries(extra)) w(rel, txt);
  return root;
}

const silencio = () => {};
const base = { title: "Título", form: { name: "Nombre" } };
const baseEn = { title: "Title", form: { name: "Name" } };

test("sin hallazgos: exit 0", () => {
  const root = fixture({ es: base, en: baseEn, codigo: 't("demo.title") + t("demo.form.name")' });
  const r = analizar({ root });
  assert.equal(r.hayHallazgos, false);
  assert.equal(main(["--root", root], silencio), 0);
});

test("valor vacío: se reporta y termina con exit 1", () => {
  const root = fixture({ es: { ...base, title: "  " }, en: baseEn });
  const r = analizar({ root });
  assert.deepEqual(r.vacias, ["es: demo.title"]);
  assert.equal(main(["--root", root], silencio), 1);
});

test("clave que apunta a un grupo: no se considera válida", () => {
  const root = fixture({ es: base, en: baseEn, codigo: 't("demo.form")' });
  const r = analizar({ root });
  assert.deepEqual(r.apuntanAGrupo.map((x) => x.clave), ["demo.form"]);
  assert.deepEqual(r.faltanEs, []);
  assert.equal(main(["--root", root], silencio), 1);
});

test("clave usada que no existe en ningún idioma", () => {
  const root = fixture({ es: base, en: baseEn, codigo: 't("demo.noExiste", "Texto de respaldo")' });
  const r = analizar({ root });
  assert.deepEqual(r.faltanEs.map((x) => x.clave), ["demo.noExiste"]);
  assert.deepEqual(r.faltanEn.map((x) => x.clave), ["demo.noExiste"]);
  assert.deepEqual(r.faltanEs[0].archivos, ["src/components/Demo.jsx"]);
});

test("clave solo en un idioma", () => {
  const root = fixture({ es: { ...base, soloEs: "x" }, en: baseEn });
  const r = analizar({ root });
  assert.deepEqual(r.soloEs, ["demo.soloEs"]);
  assert.deepEqual(r.soloEn, []);
});

test("archivo de locales sin registrar en i18n.js", () => {
  const root = fixture({ es: base, en: baseEn, extra: { "src/locales/es/nuevo.json": "{}" } });
  const r = analizar({ root });
  assert.deepEqual(r.sinRegistrar, ["src/locales/es/nuevo.json"]);
});

test("claves en headerKey y titleKey también se verifican", () => {
  const root = fixture({ es: base, en: baseEn, codigo: '({ headerKey: "demo.otra", titleKey: "demo.title" })' });
  const r = analizar({ root });
  assert.deepEqual(r.faltanEs.map((x) => x.clave), ["demo.otra"]);
});

test("las pruebas (__tests__ y .spec) no cuentan como uso", () => {
  const root = fixture({ es: base, en: baseEn, extra: { "src/components/__tests__/X.spec.jsx": 't("demo.soloEnPrueba")' } });
  assert.equal(analizar({ root }).hayHallazgos, false);
});

test("sin src/i18n.js: exit 2", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "verificar-claves-vacio-"));
  const errOriginal = console.error;
  console.error = silencio;
  try {
    assert.equal(main(["--root", root], silencio), 2);
  } finally {
    console.error = errOriginal;
  }
});
