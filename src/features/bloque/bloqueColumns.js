/*=============================================================================
 Nombre del archivo : bloqueColumns.js
 Descripcion        : Columnas opcionales de la grilla de bloques.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Columnas que se pueden ocultar en la grilla de bloques y su visibilidad por defecto.
 * @module bloqueColumns
 */

export const HIDEABLE_COLUMNS = [
  { field: "sedeNombre", headerKey: "bloque.columns.sede" },
  { field: "tipoBloqueNombre", headerKey: "bloque.columns.type" },
  { field: "direccion", headerKey: "bloque.columns.address" },
  { field: "numeroPisos", headerKey: "bloque.columns.floors" },
  { field: "coordenadas", headerKey: "bloque.columns.coordinates" },
  { field: "id", headerKey: "bloque.columns.id" },
];

export const DEFAULT_COLUMN_VISIBILITY = {
  sedeNombre: true,
  tipoBloqueNombre: true,
  direccion: true,
  numeroPisos: true,
  coordenadas: false,
  id: false,
};
