import { describe, expect, it } from "vitest";

import {
  buildProduccionFetchParams,
  filterProduccionRows,
  filtrosProduccionVacios,
  normalizeProduccionRows,
  parseProduccionServerError,
} from "../produccionList.utils.js";

describe("produccionList.utils", () => {
  const lookups = {
    tiposProduccion: [{ id: 5, name: "Agrícola" }],
    espacios: [{ id: 8, nombre: "Lote Norte" }],
    secciones: [{ id: 13, nombre: "Sección A", espacioId: 8 }],
    subsecciones: [{ id: 21, nombre: "Subsección 1", seccionId: 13 }],
  };

  it("normaliza la fila de producción con tipo, espacio, sección y subsección", () => {
    const rows = normalizeProduccionRows(
      [
        {
          id: 99,
          nombre: "Producción de Tomate",
          fechaInicio: "2026-12-01T08:00:00Z",
          fechaFinal: "2026-12-15T17:00:00Z",
          tipoProduccionId: 5,
          espacioId: 8,
          subSeccionId: 21,
          estadoId: 1,
        },
      ],
      lookups,
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      tipoProduccionNombre: "Agrícola",
      espacioNombre: "Lote Norte",
      seccionId: 13,
      seccionNombre: "Sección A",
      subseccionNombre: "Subsección 1",
      isActive: true,
    });
  });

  it("preserva los nombres planos cuando el backend ya devuelve el contrato del listado", () => {
    const rows = normalizeProduccionRows([
      {
        id: 7,
        nombre: "Producción API",
        tipoProduccionId: 2,
        tipoProduccionNombre: "Pecuaria",
        fechaInicio: "2026-12-09T20:51:36.446Z",
        fechaFinal: "2026-12-09T20:51:36.446Z",
        espacioId: 11,
        espacioNombre: "Espacio Central",
        seccionId: 22,
        seccionNombre: "Sección Norte",
        subseccionId: 33,
        subseccionNombre: "Subsección Alta",
      },
    ]);

    expect(rows[0]).toMatchObject({
      tipoProduccionNombre: "Pecuaria",
      espacioNombre: "Espacio Central",
      seccionNombre: "Sección Norte",
      subseccionNombre: "Subsección Alta",
    });
  });

  it("filtra por nombre, rango de fechas y ubicación", () => {
    const rows = normalizeProduccionRows(
      [
        {
          id: 1,
          nombre: "Producción de Tomate",
          fechaInicio: "2026-12-01T08:00:00Z",
          fechaFinal: "2026-12-15T17:00:00Z",
          tipoProduccionId: 5,
          espacioId: 8,
          subSeccionId: 21,
          estadoId: 1,
        },
        {
          id: 2,
          nombre: "Producción de Maíz",
          fechaInicio: "2026-11-01T08:00:00Z",
          fechaFinal: "2026-11-15T17:00:00Z",
          tipoProduccionId: 5,
          espacioId: 8,
          subSeccionId: 21,
          estadoId: 2,
        },
      ],
      lookups,
    );

    const filtered = filterProduccionRows(rows, {
      ...filtrosProduccionVacios,
      nombre: "tomate",
      fechaInicioDesde: "2026-12-01",
      fechaFinalHasta: "2026-12-31",
      espacioId: "8",
      seccionId: "13",
      subseccionId: "21",
    });

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(1);
  });

  it("excluye producciones inactivas del listado", () => {
    const rows = normalizeProduccionRows(
      [{ id: 3, nombre: "Inactiva", estadoId: 2 }],
      lookups,
    );

    expect(filterProduccionRows(rows, filtrosProduccionVacios)).toEqual([]);
  });

  it("parsea errores 403 como acceso denegado", () => {
    const parsed = parseProduccionServerError({
      response: {
        status: 403,
        data: { detail: "Sin permisos" },
      },
    });

    expect(parsed).toEqual({
      status: 403,
      detail: "Sin permisos",
      messageKey: "forbidden",
    });
  });

  it("mapea los filtros del frontend a los query params esperados por backend", () => {
    const params = buildProduccionFetchParams({
      page: 2,
      size: 25,
      filters: {
        nombre: "tomate",
        tipoProduccionId: "5",
        fechaInicioDesde: "2026-12-01",
        fechaFinalHasta: "2026-12-31",
        espacioId: "8",
        seccionId: "13",
        subseccionId: "21",
      },
    });

    expect(params).toEqual({
      page: 2,
      size: 25,
      sortBy: "id,desc",
      nombre: "tomate",
      tipoProduccionId: "5",
      fechaInicio: "2026-12-01",
      fechaFinal: "2026-12-31",
      espacioId: "8",
      seccionId: "13",
      subseccionId: "21",
    });
  });
});
