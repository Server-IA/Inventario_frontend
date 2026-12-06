/*=============================================================================
 Nombre del archivo : axiosConfig.js
 Descripcion        : Punto de compatibilidad para el cliente HTTP principal.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-05-08 | 0.4.0   | Cesar Medina         | Creación del archivo.                         |
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se conserva compatibilidad tras moverlo a lib.|
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * @module axiosConfig
 * @description Reexporta el cliente HTTP principal desde `src/lib/http.js`
 * para permitir una migracion gradual de imports.
 */
export { default } from "../lib/http.js";
