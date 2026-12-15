/*=============================================================================
 Nombre del archivo : produccionList.utils.js
 Descripcion        : Utilidades de listado, filtros y normalizacion para el
                      modulo de producciones (HU-047.1).
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Creación de utilidades para |
 |            |         |                      | listado, filtros y errores. |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-14 | 0.5.0   | Cesar Medina         | Corrige mapeo de fecha fin  |
 |            |         |                      | para filtros backend.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/

export const filtrosProduccionVacios = {
  nombre: "",
  tipoProduccionId: "",
  fechaInicioDesde: "",
  fechaFinalHasta: "",
  espacioId: "",
  seccionId: "",
  subseccionId: "",
};

export const unwrapCollection = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
};

export const buildProduccionFetchParams = ({
  page = 0,
  size = 10,
  filters = {},
  overrides = {},
} = {}) => {
  const filterParamMap = {
    nombre: "nombre",
    tipoProduccionId: "tipoProduccionId",
    fechaInicioDesde: "fechaInicio",
    fechaFinalHasta: "fechaFin",
    espacioId: "espacioId",
    seccionId: "seccionId",
    subseccionId: "subseccionId",
  };

  const params = {
    page,
    size,
    sortBy: "id,desc",
    ...overrides,
  };

  Object.entries(filters || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params[filterParamMap[key] ?? key] = value;
    }
  });

  return params;
};

export const extractProduccionHeader = (payload = {}) => ({
  totalElements: Number(payload?.header?.totalElements ?? payload?.totalElements ?? 0),
  totalPages: Number(payload?.header?.totalPages ?? payload?.totalPages ?? 0),
  size: Number(payload?.header?.size ?? payload?.size ?? 0),
  number: Number(payload?.header?.number ?? payload?.number ?? 0),
  numberOfElements: Number(
    payload?.header?.numberOfElements ?? payload?.numberOfElements ?? 0,
  ),
  empty: Boolean(payload?.header?.empty ?? payload?.empty ?? false),
});

export const toDateOnly = (value) => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 10);
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toIdMap = (items = []) =>
  Object.fromEntries(
    unwrapCollection(items)
      .filter((item) => item?.id != null)
      .map((item) => [String(item.id), item]),
  );

const resolveEstadoId = (item = {}) =>
  item?.estado?.id ??
  item?.estadoId ??
  item?.estado_id ??
  null;

const resolveTipoProduccionId = (item = {}) =>
  item?.tipoProduccion?.id ??
  item?.tipoProduccionId ??
  item?.tipo_produccion_id ??
  null;

const resolveSubseccionId = (item = {}) =>
  item?.subSeccion?.id ??
  item?.subseccion?.id ??
  item?.subSeccionId ??
  item?.subseccionId ??
  item?.sub_seccion_id ??
  item?.subseccion_id ??
  null;

const resolveEspacioId = (item = {}) =>
  item?.espacio?.id ??
  item?.espacioId ??
  item?.espacio_id ??
  null;

export const normalizeProduccionRows = (items = [], lookups = {}) => {
  const tiposById = toIdMap(lookups.tiposProduccion);
  const espaciosById = toIdMap(lookups.espacios);
  const seccionesById = toIdMap(lookups.secciones);
  const subseccionesById = toIdMap(lookups.subsecciones);

  return unwrapCollection(items).map((item) => {
    const tipoProduccionId = resolveTipoProduccionId(item);
    const subseccionId = resolveSubseccionId(item);
    const subseccion = subseccionesById[String(subseccionId)] || {};

    const seccionId =
      item?.subSeccion?.seccion?.id ??
      item?.subseccion?.seccion?.id ??
      item?.seccion?.id ??
      item?.seccionId ??
      item?.seccion_id ??
      subseccion?.seccionId ??
      subseccion?.seccion?.id ??
      null;

    const seccion = seccionesById[String(seccionId)] || {};

    const espacioId =
      resolveEspacioId(item) ??
      item?.seccion?.espacioId ??
      item?.seccion?.espacio?.id ??
      seccion?.espacioId ??
      seccion?.espacio?.id ??
      null;

    const espacio = espaciosById[String(espacioId)] || {};
    const estadoId = resolveEstadoId(item);
    const isActive = estadoId == null ? true : Number(estadoId) === 1;

    return {
      ...item,
      estadoId,
      isActive,
      nombre: item?.nombre ?? "",
      fechaInicio: item?.fechaInicio ?? item?.fecha_inicio ?? "",
      fechaFinal: item?.fechaFinal ?? item?.fecha_final ?? "",
      tipoProduccionId,
      tipoProduccionNombre:
        item?.tipoProduccionNombre ??
        item?.tipo_produccion_nombre ??
        item?.tipoProduccion?.nombre ??
        item?.tipoProduccion?.name ??
        tiposById[String(tipoProduccionId)]?.name ??
        tiposById[String(tipoProduccionId)]?.nombre ??
        "",
      espacioId,
      espacioNombre:
        item?.espacioNombre ??
        item?.espacio_nombre ??
        item?.espacio?.nombre ??
        item?.espacio?.name ??
        espacio?.nombre ??
        espacio?.name ??
        "",
      seccionId,
      seccionNombre:
        item?.seccionNombre ??
        item?.seccion_nombre ??
        item?.seccion?.nombre ??
        item?.seccion?.name ??
        item?.subSeccion?.seccion?.nombre ??
        item?.subSeccion?.seccion?.name ??
        item?.subseccion?.seccion?.nombre ??
        item?.subseccion?.seccion?.name ??
        seccion?.nombre ??
        seccion?.name ??
        "",
      subseccionId,
      subseccionNombre:
        item?.subseccionNombre ??
        item?.sub_seccion_nombre ??
        item?.subSeccion?.nombre ??
        item?.subSeccion?.name ??
        item?.subseccion?.nombre ??
        item?.subseccion?.name ??
        subseccion?.nombre ??
        subseccion?.name ??
        "",
    };
  });
};

export const toProduccionFilterOptions = (items = [], valueKeys = [], labelKeys = []) => {
  const seen = new Map();

  unwrapCollection(items).forEach((item) => {
    const value = valueKeys
      .map((key) => item?.[key])
      .find((candidate) => candidate !== undefined && candidate !== null && candidate !== "");
    const label = labelKeys
      .map((key) => item?.[key])
      .find((candidate) => candidate !== undefined && candidate !== null && candidate !== "");

    if (value !== undefined && value !== null && label) {
      seen.set(String(value), {
        value,
        label,
      });
    }
  });

  return Array.from(seen.values()).sort((left, right) =>
    String(left.label).localeCompare(String(right.label), "es", { sensitivity: "base" }),
  );
};

export const hasActiveProduccionFilters = (filters = {}) =>
  Object.values(filters || {}).some((value) => String(value || "").trim() !== "");

export const filterProduccionRows = (rows = [], filters = {}) => {
  const normalizedNombre = String(filters.nombre || "").trim().toLowerCase();
  const normalizedTipoProduccionId = String(filters.tipoProduccionId || "").trim();
  const normalizedEspacioId = String(filters.espacioId || "").trim();
  const normalizedSeccionId = String(filters.seccionId || "").trim();
  const normalizedSubseccionId = String(filters.subseccionId || "").trim();
  const fechaInicioDesde = toDateOnly(filters.fechaInicioDesde);
  const fechaFinalHasta = toDateOnly(filters.fechaFinalHasta);

  return (Array.isArray(rows) ? rows : []).filter((row) => {
    if (!row?.isActive) return false;

    if (
      normalizedNombre &&
      !String(row?.nombre || "").toLowerCase().includes(normalizedNombre)
    ) {
      return false;
    }

    if (
      normalizedTipoProduccionId &&
      String(row?.tipoProduccionId || "") !== normalizedTipoProduccionId
    ) {
      return false;
    }

    if (normalizedEspacioId && String(row?.espacioId || "") !== normalizedEspacioId) {
      return false;
    }

    if (normalizedSeccionId && String(row?.seccionId || "") !== normalizedSeccionId) {
      return false;
    }

    if (
      normalizedSubseccionId &&
      String(row?.subseccionId || row?.subSeccionId || "") !== normalizedSubseccionId
    ) {
      return false;
    }

    const rowFechaInicio = toDateOnly(row?.fechaInicio);
    const rowFechaFinal = toDateOnly(row?.fechaFinal);

    if (fechaInicioDesde && (!rowFechaInicio || rowFechaInicio < fechaInicioDesde)) {
      return false;
    }

    if (fechaFinalHasta && (!rowFechaFinal || rowFechaFinal > fechaFinalHasta)) {
      return false;
    }

    return true;
  });
};

export const parseProduccionServerError = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data;
  const detail = data?.detail || data?.message || data?.mensaje || "";
  const messageKey =
    status === 403 ? "forbidden" : status === 404 ? "notFound" : "listError";

  return {
    status,
    detail,
    messageKey,
  };
};
