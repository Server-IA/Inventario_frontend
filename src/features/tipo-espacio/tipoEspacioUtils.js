/*=============================================================================
 Nombre del archivo : tipoEspacioUtils.js
 Descripcion        : Constantes compartidas del modulo de tipo de espacio.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Creación del archivo.                         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Constantes y ayudas del módulo de tipo de espacio.
 * @module tipoEspacioUtils
 */

export const ESTADO_ACTIVO = 1;
export const ESTADO_INACTIVO = 2;
export const NOMBRE_MAX = 60;
export const DESCRIPCION_MAX = 255;
export const ESPACIOS_PAGE_SIZE = 1000;
export const INVALID_CHARS = /[<>"'`;{}[\]\\]/;
