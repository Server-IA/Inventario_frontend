import { describe, expect, it } from "vitest";

import {
  buildProduccionPayload,
  createEmptyProduccionForm,
  createEmptyProductoDraft,
  extractBackendFieldErrors,
  filterChildCatalog,
  getProductoId,
  getProductoPresentacionLabel,
  getProductoPresentacionProductoId,
  hasDuplicateProduccionProducts,
  hasInvalidProduccionProducts,
  isValidDateRange,
  isValidOptionalQuantity,
  mapCatalogOptions,
  normalizeProduccionDetailForm,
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

  it("marca el listado cuando una cantidad editada es inválida", () => {
    const errors = validateProduccionForm({
      ...createEmptyProduccionForm(),
      nombre: "Producción",
      tipoProduccionId: "4",
      espacioId: "8",
      productos: [{ productoId: 1, productoPresentacionId: 2, cantidad: "0" }],
    });

    expect(isValidOptionalQuantity("0")).toBe(false);
    expect(hasInvalidProduccionProducts([{ cantidad: "-5" }])).toBe(true);
    expect(errors.productos).toBe("invalidQuantity");
  });

  it("valida duplicados y cantidad inválida al agregar productos", () => {
    const presentaciones = [
      { id: 9, productoId: 3, estadoId: 1 },
      { id: 10, productoId: 3, estadoId: 1 },
    ];

    const duplicateErrors = validateProduccionProductDraft(
      {
        ...createEmptyProductoDraft(),
        productoId: "3",
        productoPresentacionId: "9",
      },
      [{ productoId: 3, productoPresentacionId: 9, cantidad: "5" }],
      presentaciones,
    );

    const quantityErrors = validateProduccionProductDraft(
      {
        ...createEmptyProductoDraft(),
        productoId: "3",
        productoPresentacionId: "10",
        cantidad: "0",
      },
      [],
      presentaciones,
    );

    expect(duplicateErrors.productoPresentacionId).toBe("duplicate");
    expect(quantityErrors.cantidad).toBe("invalidQuantity");
  });

  it("rechaza presentaciones inactivas al agregar productos", () => {
    const errors = validateProduccionProductDraft(
      {
        ...createEmptyProductoDraft(),
        productoId: "3",
        productoPresentacionId: "11",
      },
      [],
      [{ id: 10, productoId: 3, estadoId: 1 }],
    );

    expect(errors.productoPresentacionId).toBe("inactivePresentation");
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

    expect(getProductoId(item)).toBe(7);
    expect(getProductoPresentacionProductoId(item)).toBe(7);
    expect(getProductoPresentacionLabel(item)).toBe("Caja 20 kg");
  });

  it("normaliza el detalle para precargar el formulario de edición", () => {
    const form = normalizeProduccionDetailForm(
      {
        id: 15,
        nombre: "Producción de prueba",
        descripcion: "Detalle de jornada",
        fechaInicio: "2026-12-10T09:21:23.282Z",
        fechaFinal: "2026-12-10T12:21:23.282Z",
        tipoProduccionId: 5,
        espacioId: 8,
        seccionId: 13,
        subseccionId: 21,
        productos: [
          {
            productoId: 11,
            productoPresentacionId: 22,
            cantidad: 15,
          },
        ],
      },
      {
        productos: [{ id: 11, nombre: "Tomate" }],
        presentaciones: [{ id: 22, nombre: "Caja 20 kg", productoId: 11 }],
      },
    );

    expect(form).toMatchObject({
      nombre: "Producción de prueba",
      descripcion: "Detalle de jornada",
      fechaInicio: "2026-12-10T09:21",
      fechaFinal: "2026-12-10T12:21",
      tipoProduccionId: "5",
      espacioId: "8",
      seccionId: "13",
      subseccionId: "21",
      productos: [
        {
          productoId: "11",
          productoNombre: "Tomate",
          productoPresentacionId: "22",
          productoPresentacionNombre: "Caja 20 kg",
          cantidad: "15",
        },
      ],
    });
  });

  it("detecta duplicados ya presentes en el listado final", () => {
    expect(
      hasDuplicateProduccionProducts([
        { productoId: "11", productoPresentacionId: "22" },
        { productoId: "11", productoPresentacionId: "22" },
      ]),
    ).toBe(true);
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
