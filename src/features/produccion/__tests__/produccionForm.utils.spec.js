import { describe, expect, it } from "vitest";

import {
  buildProduccionPayload,
  createEmptyProduccionForm,
  createEmptyProductoDraft,
  extractBackendFieldErrors,
  filterChildCatalog,
  getProductoPresentacionLabel,
  getProductoPresentacionProductoId,
  isValidDateRange,
  mapCatalogOptions,
  validateProduccionForm,
  validateProduccionProductDraft,
} from "../produccionForm.utils.js";

describe("produccionForm.utils", () => {
  it("valida campos obligatorios y productos requeridos", () => {
    const errors = validateProduccionForm(createEmptyProduccionForm());

    expect(errors).toEqual({
      nombre: "required",
      tipoProduccionId: "required",
      espacioId: "required",
      productos: "required",
    });
  });

  it("detecta rango de fechas inválido", () => {
    const errors = validateProduccionForm({
      ...createEmptyProduccionForm(),
      nombre: "Producción",
      tipoProduccionId: "4",
      espacioId: "8",
      productos: [{ productoId: 1, productoPresentacionId: 2, cantidad: "10" }],
      fechaInicio: "2026-12-10T09:00",
      fechaFinal: "2026-12-09T09:00",
    });

    expect(errors.fechaFinal).toBe("invalidDateRange");
    expect(isValidDateRange("2026-12-10T09:00", "2026-12-09T09:00")).toBe(false);
  });

  it("valida duplicados y cantidad inválida al agregar productos", () => {
    const duplicateErrors = validateProduccionProductDraft(
      {
        ...createEmptyProductoDraft(),
        productoId: "3",
        productoPresentacionId: "9",
      },
      [{ productoId: 3, productoPresentacionId: 9, cantidad: "5" }],
    );

    const quantityErrors = validateProduccionProductDraft({
      ...createEmptyProductoDraft(),
      productoId: "3",
      productoPresentacionId: "10",
      cantidad: "0",
    });

    expect(duplicateErrors.productoPresentacionId).toBe("duplicate");
    expect(quantityErrors.cantidad).toBe("invalidQuantity");
  });

  it("arma el payload del backend con ids numéricos y cantidad opcional", () => {
    const payload = buildProduccionPayload({
      nombre: " Producción de cebolla ",
      descripcion: " Jornada principal ",
      fechaInicio: "2026-12-10T09:21",
      fechaFinal: "2026-12-10T18:45",
      tipoProduccionId: "5",
      espacioId: "8",
      seccionId: "13",
      subseccionId: "",
      productos: [
        { productoId: "11", productoPresentacionId: "22", cantidad: "15" },
        { productoId: "12", productoPresentacionId: "24", cantidad: "" },
      ],
    });

    expect(payload).toEqual({
      nombre: "Producción de cebolla",
      descripcion: "Jornada principal",
      fechaInicio: "2026-12-10T09:21:00",
      fechaFinal: "2026-12-10T18:45:00",
      tipoProduccionId: 5,
      espacioId: 8,
      seccionId: 13,
      subseccionId: null,
      productos: [
        { productoId: 11, productoPresentacionId: 22, cantidad: 15 },
        { productoId: 12, productoPresentacionId: 24, cantidad: null },
      ],
      rangoFechasValido: true,
    });
  });

  it("mapea catálogos activos y filtra hijos por padre", () => {
    const secciones = [
      { id: 1, nombre: "Sección Norte", espacioId: 8, estadoId: 1 },
      { id: 2, nombre: "Sección Inactiva", espacioId: 8, estadoId: 2 },
    ];

    const options = mapCatalogOptions(secciones, "Sección");
    const filtered = filterChildCatalog(secciones, (item) => item.espacioId, "8");

    expect(options).toEqual([
      {
        value: "1",
        label: "Sección Norte",
        raw: secciones[0],
      },
    ]);
    expect(filtered).toHaveLength(2);
  });

  it("resuelve producto y etiqueta desde producto_presentacion", () => {
    const item = {
      id: 44,
      producto: { id: 7, nombre: "Tomate" },
      presentacion: { nombre: "Caja 20 kg" },
    };

    expect(getProductoPresentacionProductoId(item)).toBe(7);
    expect(getProductoPresentacionLabel(item)).toBe("Caja 20 kg");
  });

  it("extrae errores de campo devueltos por backend", () => {
    const errors = extractBackendFieldErrors({
      fieldErrors: [
        { field: "nombre", message: "El nombre es obligatorio." },
        { field: "espacioId", message: "El espacio no pertenece a la empresa." },
      ],
    });

    expect(errors).toEqual({
      nombre: "El nombre es obligatorio.",
      espacioId: "El espacio no pertenece a la empresa.",
    });
  });
});
