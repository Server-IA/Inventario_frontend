/*=============================================================================
 Nombre del archivo : grupoUtils.js
 Descripcion        : Constantes compartidas del modulo de grupos.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.                         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Constantes del módulo de grupos.
 * @module grupoUtils
 */

export const ESTADO_ACTIVO = 1;
export const ESTADO_INACTIVO = 2;
export const NOMBRE_MAX = 100;
export const DESCRIPCION_MAX = 500;
export const EMPRESAS_POR_GRUPO = 1;
export const INVALID_CHARS = /[<>"'`;{}[\]\\]/;
