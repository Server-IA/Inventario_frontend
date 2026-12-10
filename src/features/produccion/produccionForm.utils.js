/*=============================================================================
 Nombre del archivo : produccionForm.utils.js
 Descripcion        : Utilidades de formulario para registro de producciones
                      (HU-047.2).
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Creación de utilidades para |
 |            |         |                      | formulario, validaciones y  |
 |            |         |                      | armado de payload.          |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/

import { unwrapCollection } from "./produccionList.utils.js";

export const createEmptyProduccionForm = () => ({
  nombre: "",
  descripcion: "",
  fechaInicio: "",
  fechaFinal: "",
  tipoProduccionId: "",
  espacioId: "",
  seccionId: "",
  subseccionId: "",
  productos: [],
});

export const createEmptyProductoDraft = () => ({
  productoId: "",
  productoPresentacionId: "",
  cantidad: "",
});

export const isActiveCatalogItem = (item = {}) => {
  const estadoId =
    item?.estadoId ??
    item?.estado_id ??
    item?.estado?.id ??
    item?.estadoGeneralId ??
    item?.estadoGeneral?.id;

  return estadoId == null ? true : Number(estadoId) === 1;
};

export const asTrimmedString = (value) => String(value ?? "").trim();

export const asNullableInteger = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number.parseInt(String(value), 10);
  return Number.isNaN(parsed) ? null : parsed;
};

export const appendSeconds = (value) => {
  const normalized = asTrimmedString(value);
  if (!normalized) return null;
  return normalized.length === 16 ? `${normalized}:00` : normalized;
};

export const isValidDateRange = (fechaInicio, fechaFinal) => {
  if (!fechaInicio || !fechaFinal) return true;
  const start = new Date(fechaInicio);
  const end = new Date(fechaFinal);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false;
  return end >= start;
};

export const validateProduccionProductDraft = (
  draft = {},
  productos = [],
) => {
  const errors = {};
  const productoId = asTrimmedString(draft.productoId);
  const productoPresentacionId = asTrimmedString(draft.productoPresentacionId);
  const cantidad = asTrimmedString(draft.cantidad);

  if (!productoId) {
    errors.productoId = "required";
  }

  if (!productoPresentacionId) {
    errors.productoPresentacionId = "required";
  }

  if (cantidad) {
    const cantidadNumber = Number(cantidad);
    if (!Number.isFinite(cantidadNumber) || cantidadNumber <= 0) {
      errors.cantidad = "invalidQuantity";
    }
  }

  if (!errors.productoPresentacionId) {
    const duplicate = (Array.isArray(productos) ? productos : []).some(
      (item) =>
        String(item?.productoId ?? "") === productoId &&
        String(item?.productoPresentacionId ?? "") === productoPresentacionId,
    );

    if (duplicate) {
      errors.productoPresentacionId = "duplicate";
    }
  }

  return errors;
};

export const validateProduccionForm = (formData = {}) => {
  const errors = {};

  if (!asTrimmedString(formData.nombre)) {
    errors.nombre = "required";
  }

  if (!asTrimmedString(formData.tipoProduccionId)) {
    errors.tipoProduccionId = "required";
  }

  if (!asTrimmedString(formData.espacioId)) {
    errors.espacioId = "required";
  }

  if (!Array.isArray(formData.productos) || formData.productos.length === 0) {
    errors.productos = "required";
  }

  if (!isValidDateRange(formData.fechaInicio, formData.fechaFinal)) {
    errors.fechaFinal = "invalidDateRange";
  }

  return errors;
};

export const buildProduccionPayload = (formData = {}) => ({
  nombre: asTrimmedString(formData.nombre),
  descripcion: asTrimmedString(formData.descripcion),
  fechaInicio: appendSeconds(formData.fechaInicio),
  fechaFinal: appendSeconds(formData.fechaFinal),
  tipoProduccionId: asNullableInteger(formData.tipoProduccionId),
  espacioId: asNullableInteger(formData.espacioId),
  seccionId: asNullableInteger(formData.seccionId),
  subseccionId: asNullableInteger(formData.subseccionId),
  productos: (Array.isArray(formData.productos) ? formData.productos : []).map((item) => ({
    productoId: asNullableInteger(item?.productoId),
    productoPresentacionId: asNullableInteger(item?.productoPresentacionId),
    cantidad: asTrimmedString(item?.cantidad)
      ? Number(asTrimmedString(item.cantidad))
      : null,
  })),
  rangoFechasValido: isValidDateRange(formData.fechaInicio, formData.fechaFinal),
});

export const getCatalogLabel = (item = {}, fallbackPrefix = "Item") =>
  item?.label ??
  item?.nombre ??
  item?.name ??
  item?.descripcion ??
  item?.description ??
  (item?.id != null ? `${fallbackPrefix} ${item.id}` : "");

export const getProductoPresentacionProductoId = (item = {}) =>
  item?.productoId ??
  item?.producto_id ??
  item?.producto?.id ??
  item?.producto?.productoId ??
  item?.productoPresentacion?.productoId ??
  item?.producto_presentacion?.productoId ??
  null;

export const getProductoPresentacionLabel = (item = {}) =>
  item?.nombre ??
  item?.name ??
  item?.presentacionNombre ??
  item?.presentacion_nombre ??
  item?.presentacion?.nombre ??
  item?.presentacion?.name ??
  item?.presentacionProducto?.nombre ??
  item?.presentacionProducto?.name ??
  "";

export const mapCatalogOptions = (items = [], fallbackPrefix = "Item") =>
  unwrapCollection(items)
    .filter((item) => item?.id != null)
    .filter(isActiveCatalogItem)
    .map((item) => ({
      value: String(item.id),
      label: getCatalogLabel(item, fallbackPrefix),
      raw: item,
    }))
    .sort((left, right) =>
      String(left.label).localeCompare(String(right.label), "es", { sensitivity: "base" }),
    );

export const filterChildCatalog = (items = [], resolver, parentId) => {
  const expected = asTrimmedString(parentId);
  if (!expected) return [];

  return unwrapCollection(items).filter((item) =>
    String(resolver(item) ?? "") === expected,
  );
};

export const extractBackendFieldErrors = (payload = {}) => {
  const nextErrors = {};
  const fieldErrors = Array.isArray(payload?.fieldErrors)
    ? payload.fieldErrors
    : Array.isArray(payload?.errors)
      ? payload.errors
      : [];

  fieldErrors.forEach((item) => {
    const field = item?.field ?? item?.path;
    const message = item?.message ?? item?.defaultMessage ?? item?.detail;
    if (field && message) {
      nextErrors[field] = message;
    }
  });

  return nextErrors;
};
