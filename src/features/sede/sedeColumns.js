/*=============================================================================
 Nombre del archivo : sedeColumns.js
 Descripcion        : Columnas opcionales de la grilla de sedes.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Columnas que se pueden ocultar en la grilla de sedes y su visibilidad por defecto.
 * @module sedeColumns
 */

export const HIDEABLE_COLUMNS = [
  { field: "tipoSedeNombre", headerKey: "sede.columns.type" },
  { field: "ubicacion", headerKey: "sede.columns.location" },
  { field: "area", headerKey: "sede.columns.area" },
  { field: "paisNombre", headerKey: "sede.columns.country" },
  { field: "departamentoNombre", headerKey: "sede.columns.department" },
  { field: "municipioNombre", headerKey: "sede.columns.municipality" },
  { field: "comuna", headerKey: "sede.columns.commune" },
  { field: "coordenadas", headerKey: "sede.columns.coordinates" },
  { field: "id", headerKey: "sede.columns.id" },
];

export const DEFAULT_COLUMN_VISIBILITY = {
  tipoSedeNombre: true,
  ubicacion: true,
  area: true,
  paisNombre: false,
  departamentoNombre: false,
  municipioNombre: false,
  comuna: false,
  coordenadas: false,
  id: false,
};
