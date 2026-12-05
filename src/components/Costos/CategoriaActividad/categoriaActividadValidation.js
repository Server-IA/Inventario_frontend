/*=============================================================================
 Nombre del archivo : categoriaActividadValidation.js
 Descripcion        : Utilidades de filtros y errores del módulo Categorías de Actividad.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-04 | 0.4.0   | Alexander Lozada     | Filtros y parseo de errores |
 |            |         |                      | del listado (HU-048.1).     |
 | 2026-12-04 | 0.5.0   | Alexander Lozada     | Validación y payload del    |
 |            |         |                      | formulario de registro      |
 |            |         |                      | (HU-048.2).                 |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/

export const filtrosVacios = {
  nombre: "",
  estadoId: "",
};

/**
 * Convierte los filtros del formulario en parámetros de GET /v1/categorias-actividad.
 */
export const toParams = (filtros = {}) => {
  const params = {};
  if (filtros.nombre && filtros.nombre.trim()) {
    params.nombre = filtros.nombre.trim();
  }
  if (filtros.estadoId !== "" && filtros.estadoId != null) {
    params.estadoId = Number(filtros.estadoId);
  }
  return params;
};

/**
 * Lee el problem+json del backend. Con error de servidor o de red no se expone el detalle:
 * el componente muestra un mensaje genérico (RF-048).
 */
export const parseServerError = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data ?? {};
  const serverError = !status || status >= 500;
  return {
    status,
    fieldErrors: serverError ? {} : { ...(data.errors ?? {}) },
    detail: serverError ? null : data.detail || data.message || null,
  };
};

export const emptyForm = {
  nombre: "",
  descripcion: "",
};

/**
 * Valida el formulario y devuelve, por campo, la clave del mensaje de validación.
 */
export const validateCategoriaActividad = (form = {}) => {
  const errors = {};
  const nombre = (form.nombre || "").trim();

  if (!nombre) {
    errors.nombre = "nombreRequired";
  } else if (nombre.length > 100) {
    errors.nombre = "nombreMaxLength";
  }
  if ((form.descripcion || "").trim().length > 1000) {
    errors.descripcion = "descripcionMaxLength";
  }
  return errors;
};

export const buildPayload = (form = {}) => ({
  nombre: (form.nombre || "").trim(),
  descripcion: (form.descripcion || "").trim(),
});
