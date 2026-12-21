/*=============================================================================
 Nombre del archivo : tipoSedeUtils.js
 Descripcion        : Constantes y ayudas compartidas del modulo de tipo de sede.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.                         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Constantes y ayudas del módulo de tipo de sede.
 * @module tipoSedeUtils
 */

export const ESTADO_ACTIVO = 1;
export const ESTADO_INACTIVO = 2;
export const NOMBRE_MAX = 60;
export const DESCRIPCION_MAX = 500;
export const SEDES_PAGE_SIZE = 1000;
export const INVALID_CHARS = /[<>"'`;{}[\]\\]/;
