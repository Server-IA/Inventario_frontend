/*=============================================================================
 Nombre del archivo : almacenColumns.js
 Descripcion        : Columnas opcionales de la grilla de almacenes.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Columnas que se pueden ocultar en la grilla de almacenes y su visibilidad por defecto.
 * @module almacenColumns
 */

export const HIDEABLE_COLUMNS = [
  { field: "espacioNombre", headerKey: "almacen.columns.space" },
  { field: "direccion", headerKey: "almacen.columns.address" },
  { field: "coordenadas", headerKey: "almacen.columns.coordinates" },
  { field: "id", headerKey: "almacen.columns.id" },
];

export const DEFAULT_COLUMN_VISIBILITY = {
  espacioNombre: true,
  direccion: true,
  coordenadas: false,
  id: false,
};
