/*=============================================================================
 Nombre del archivo : i18n.js
 Descripcion        : Punto de compatibilidad para la inicializacion de i18n.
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
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se convierte en punto puente hacia src/app.   |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
export {
  default,
  defaultTranslationGroups,
  ensureI18nResources,
  i18nReady,
  resolveAppLanguage,
  translationGroups,
} from "./app/i18n.js";
