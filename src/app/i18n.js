/*=============================================================================
 Nombre del archivo : i18n.js
 Descripcion        : Inicializa la internacionalizacion desde la capa app.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-05-08 | 0.4.0   | Cesar Medina         | Creación del archivo.                         |
 | 2026-06-06 | 0.4.0   | Jeisson Sanchez      | Traducciones geográficas.                     |
 | 2026-06-26 | 0.4.0   | Jeisson Sanchez      | Traducciones Kardex.                          |
 | 2026-09-11 | 0.4.0   | Cesar Medina         | Traducciones modulo Sede.                     |
 | 2026-10-16 | 0.4.0   | Jeisson Sanchez      | Integrar traducciones para módulo de costos.  |
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se reubica la inicializacion de i18n en src/app. |
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Divide la carga de traducciones por grupos    |
 |            |         |                      | según la ruta o modulo activo.                |
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Agrega traducciones del modulo de             |
 |            |         |                      | producciones al registro lazy.                |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Traducciones del modulo Tipo de sede.         |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Traducciones del modulo Grupo.                |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Traducciones del modulo Tipo de bloque.       |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Traducciones del modulo Bloque.               |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Traducciones de Espacio y Tipo de espacio.    |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Traducciones de Sección y Subsección.         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * @module app/i18n
 * @description Inicializa `i18next`, registra grupos de traduccion del idioma
 * activo bajo demanda y expone utilidades para resolver el idioma actual.
 */
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const normalizeLanguage = (language) =>
  String(language || "")
    .toLowerCase()
    .startsWith("en")
    ? "en"
    : "es";

const translationGroupLoaders = {
  common: {
    es: () => import("../locales/es/common.json"),
    en: () => import("../locales/en/common.json"),
  },
  auth: {
    es: () => import("../locales/es/auth.json"),
    en: () => import("../locales/en/auth.json"),
  },
  usuario: {
    es: () => import("../locales/es/usuario.json"),
    en: () => import("../locales/en/usuario.json"),
  },
  almacen: {
    es: () => import("../locales/es/almacen.json"),
    en: () => import("../locales/en/almacen.json"),
  },
  empresaRol: {
    es: () => import("../locales/es/empresaRol.json"),
    en: () => import("../locales/en/empresaRol.json"),
  },
  localizacionGeografica: {
    es: () => import("../locales/es/localizacionGeografica.json"),
    en: () => import("../locales/en/localizacionGeografica.json"),
  },
  pedido: {
    es: () => import("../locales/es/pedido.json"),
    en: () => import("../locales/en/pedido.json"),
  },
  sede: {
    es: () => import("../locales/es/sede.json"),
    en: () => import("../locales/en/sede.json"),
  },
  tipoSede: {
    es: () => import("../locales/es/tipoSede.json"),
    en: () => import("../locales/en/tipoSede.json"),
  },
  espacio: {
    es: () => import("../locales/es/espacio.json"),
    en: () => import("../locales/en/espacio.json"),
  },
  tipoEspacio: {
    es: () => import("../locales/es/tipoEspacio.json"),
    en: () => import("../locales/en/tipoEspacio.json"),
  },
  seccion: {
    es: () => import("../locales/es/seccion.json"),
    en: () => import("../locales/en/seccion.json"),
  },
  subseccion: {
    es: () => import("../locales/es/subseccion.json"),
    en: () => import("../locales/en/subseccion.json"),
  },
  bloque: {
    es: () => import("../locales/es/bloque.json"),
    en: () => import("../locales/en/bloque.json"),
  },
  tipoBloque: {
    es: () => import("../locales/es/tipoBloque.json"),
    en: () => import("../locales/en/tipoBloque.json"),
  },
  grupo: {
    es: () => import("../locales/es/grupo.json"),
    en: () => import("../locales/en/grupo.json"),
  },
  vencimiento: {
    es: () => import("../locales/es/vencimiento.json"),
    en: () => import("../locales/en/vencimiento.json"),
  },
  empresa: {
    es: () => import("../locales/es/empresa.json"),
    en: () => import("../locales/en/empresa.json"),
  },
  costos: {
    es: () => import("../locales/es/costos.json"),
    en: () => import("../locales/en/costos.json"),
  },
  kardex: {
    es: () => import("../locales/es/kardex.json"),
    en: () => import("../locales/en/kardex.json"),
  },
  ordenCompra: {
    es: () => import("../locales/es/ordenCompra.json"),
    en: () => import("../locales/en/ordenCompra.json"),
  },
  produccion: {
    es: () => import("../locales/es/produccion.json"),
    en: () => import("../locales/en/produccion.json"),
  },
};

const bootstrapTranslationGroups = ["common", "auth"];
const availableTranslationGroups = Object.keys(translationGroupLoaders);
const loadedTranslationGroups = new Set();
const resourceStore = {};
let isInitializing = false;

const normalizeTranslationGroups = (groups = []) =>
  [...new Set((Array.isArray(groups) ? groups : [groups]).filter(Boolean))].filter(
    (group) => Object.prototype.hasOwnProperty.call(translationGroupLoaders, group),
  );

const emitTranslationLoaded = (language) => {
  if (typeof i18n.emit !== "function") {
    return;
  }

  i18n.emit("loaded", { [language]: ["translation"] });
};

const registerTranslationGroup = (language, group, resources) => {
  const existingResources = resourceStore[language]?.translation || {};
  const nextResources = {
    ...existingResources,
    [group]: resources,
  };

  resourceStore[language] = { translation: nextResources };

  if (typeof i18n.addResourceBundle === "function") {
    i18n.addResourceBundle(language, "translation", { [group]: resources }, true, true);
  }

  i18n.options = {
    ...(i18n.options || {}),
    resources: {
      ...((i18n.options && i18n.options.resources) || {}),
      [language]: { translation: nextResources },
    },
  };

  emitTranslationLoaded(language);
};

const loadTranslationGroup = async (language, group) => {
  const normalizedLanguage = normalizeLanguage(language);
  const normalizedGroup = normalizeTranslationGroups(group)[0];

  if (!normalizedGroup) {
    return normalizedLanguage;
  }

  const cacheKey = `${normalizedLanguage}:${normalizedGroup}`;
  if (loadedTranslationGroups.has(cacheKey)) {
    return normalizedLanguage;
  }

  const loader = translationGroupLoaders[normalizedGroup]?.[normalizedLanguage];
  if (!loader) {
    return normalizedLanguage;
  }

  const resources = await loader();
  registerTranslationGroup(normalizedLanguage, normalizedGroup, resources.default);
  loadedTranslationGroups.add(cacheKey);

  return normalizedLanguage;
};

const loadTranslationGroups = async (language, groups = []) => {
  const normalizedLanguage = normalizeLanguage(language);
  const normalizedGroups = normalizeTranslationGroups(groups);

  await Promise.all(
    normalizedGroups.map((group) => loadTranslationGroup(normalizedLanguage, group)),
  );

  return normalizedLanguage;
};

export const resolveAppLanguage = (language) =>
  normalizeLanguage(
    language ||
      localStorage.getItem("preferredLanguage") ||
      localStorage.getItem("i18nextLng") ||
      (typeof navigator !== "undefined" ? navigator.language : "es")
  );

const initialLanguage = resolveAppLanguage();
const defaultChangeLanguage =
  typeof i18n.changeLanguage === "function"
    ? i18n.changeLanguage.bind(i18n)
    : async (language) => language;

const initializeI18n = async () => {
  if (i18n.isInitialized) {
    return i18n;
  }

  isInitializing = true;

  try {
    await loadTranslationGroups(initialLanguage, bootstrapTranslationGroups);

    await i18n
      .use(LanguageDetector)
      .use(initReactI18next)
      .init({
        lng: initialLanguage,
        resources: resourceStore,
        fallbackLng: "es",
        supportedLngs: ["es", "en"],
        load: "languageOnly",
        partialBundledLanguages: true,
        react: {
          useSuspense: false,
          bindI18n: "languageChanged loaded",
          bindI18nStore: "added removed",
        },
        detection: {
          order: ["localStorage", "navigator", "htmlTag"],
          caches: ["localStorage"],
          lookupLocalStorage: "preferredLanguage",
        },
        interpolation: {
          escapeValue: false,
        },
        returnNull: false,
      });

    return i18n;
  } finally {
    isInitializing = false;
  }
};

export const i18nReady = initializeI18n();

export const ensureI18nResources = async (groups = [], language) => {
  await i18nReady;

  const normalizedLanguage = normalizeLanguage(
    language || i18n.resolvedLanguage || i18n.language || initialLanguage,
  );
  const normalizedGroups = normalizeTranslationGroups(groups);

  if (!normalizedGroups.length) {
    return normalizedLanguage;
  }

  await loadTranslationGroups(normalizedLanguage, normalizedGroups);
  return normalizedLanguage;
};

i18n.changeLanguage = async (language, ...args) => {
  if (isInitializing) {
    return defaultChangeLanguage(normalizeLanguage(language), ...args);
  }

  await i18nReady;
  const normalizedLanguage = normalizeLanguage(language);

  await loadTranslationGroups(normalizedLanguage, bootstrapTranslationGroups);
  return defaultChangeLanguage(normalizedLanguage, ...args);
};

export const translationGroups = availableTranslationGroups;
export const defaultTranslationGroups = bootstrapTranslationGroups;

export default i18n;
