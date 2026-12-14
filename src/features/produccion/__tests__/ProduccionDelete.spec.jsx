import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import axios from "@/lib/http.js";

vi.mock("@/lib/http.js", () => ({
  default: {
    get: vi.fn(),
    delete: vi.fn(),
  },
}));

const { translate } = vi.hoisted(() => ({
  translate: (key, valueOrOptions) => {
    if (typeof valueOrOptions === "string") return valueOrOptions;
    if (valueOrOptions && typeof valueOrOptions === "object" && valueOrOptions.defaultValue) {
      return valueOrOptions.defaultValue.replace("{{name}}", valueOrOptions.name ?? "");
    }
    return key;
  },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: translate, i18n: { language: "es" } }),
}));

vi.mock("@/components/MessageSnackBar.jsx", () => ({
  default: ({ message = {} }) =>
    message.open ? (
      <div data-testid="mock-snackbar" role="alert">
        {message.text}
      </div>
    ) : null,
}));

vi.mock("@/components/common/SectionHeader.jsx", () => ({
  default: () => <div data-testid="produccion-section-header" />,
}));

vi.mock("@/components/common/CrudFilterModal.jsx", () => ({
  default: () => null,
}));

vi.mock("@/features/produccion/ProduccionForm.jsx", () => ({
  default: () => null,
}));

vi.mock("@/components/common/GridActionBar.jsx", () => ({
  default: ({ onDelete, canDelete }) => (
    <button onClick={onDelete} disabled={!canDelete}>
      Eliminar
    </button>
  ),
}));

vi.mock("@/components/common/AppDataGrid.jsx", () => ({
  default: ({ rows = [], setSelectedRow, loading = false, localeText = {} }) => (
    <div data-testid="mock-produccion-grid">
      {loading ? <span>Cargando...</span> : null}
      {rows.map((row) => (
        <button
          key={row.id}
          data-testid={`select-row-${row.id}`}
          onClick={() => setSelectedRow?.(row)}
        >
          Seleccionar {row.nombre}
        </button>
      ))}
      {!loading && rows.length === 0 ? <span>{localeText.noRowsLabel}</span> : null}
    </div>
  ),
}));

import Produccion from "@/features/produccion/Produccion.jsx";

const theme = createTheme({ palette: { mode: "light" } });

const createListResponse = (rows) => ({
  data: {
    header: {
      totalElements: rows.length,
      totalPages: rows.length ? 1 : 0,
      size: 10,
      number: 0,
      first: true,
      last: true,
      numberOfElements: rows.length,
      empty: rows.length === 0,
    },
    data: rows,
  },
});

describe("Produccion - HU-047.4 eliminar producción", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    let listCall = 0;

    axios.get.mockImplementation((url) => {
      if (url === "/v1/produccion") {
        listCall += 1;
        if (listCall === 1) {
          return Promise.resolve(
            createListResponse([
              {
                id: 101,
                nombre: "Producción Norte",
                tipoProduccionId: 5,
                tipoProduccionNombre: "Agrícola",
                fechaInicio: "2026-12-10T09:21:23.282Z",
                fechaFinal: "2026-12-10T12:21:23.282Z",
                espacioId: 8,
                espacioNombre: "Lote Norte",
                seccionId: 13,
                seccionNombre: "Sección A",
                subseccionId: 21,
                subseccionNombre: "Subsección 1",
                estadoId: 1,
              },
            ]),
          );
        }

        return Promise.resolve(createListResponse([]));
      }

      return Promise.resolve({ data: [] });
    });

    axios.delete.mockResolvedValue({ status: 204 });
  });

  it("habilita el botón eliminar al seleccionar una fila y pide confirmación", async () => {
    render(
      <ThemeProvider theme={theme}>
        <Produccion />
      </ThemeProvider>,
    );

    const deleteButton = await screen.findByRole("button", { name: "Eliminar" });
    expect(deleteButton).toBeDisabled();

    fireEvent.click(screen.getByTestId("select-row-101"));
    expect(screen.getByRole("button", { name: "Eliminar" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(await screen.findByText("Eliminar producción")).toBeInTheDocument();
    expect(
      screen.getByText('¿Está seguro que desea inactivar la producción "Producción Norte"?'),
    ).toBeInTheDocument();
    expect(axios.delete).not.toHaveBeenCalled();
  });

  it("cancela la eliminación sin modificar la producción", async () => {
    render(
      <ThemeProvider theme={theme}>
        <Produccion />
      </ThemeProvider>,
    );

    fireEvent.click(await screen.findByTestId("select-row-101"));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "common.actions.cancel" }));

    await waitFor(() => {
      expect(screen.queryByText("Eliminar producción")).not.toBeInTheDocument();
    });

    expect(axios.delete).not.toHaveBeenCalled();
    expect(screen.getByTestId("select-row-101")).toBeInTheDocument();
  });

  it("elimina la producción, recarga el listado y muestra confirmación", async () => {
    render(
      <ThemeProvider theme={theme}>
        <Produccion />
      </ThemeProvider>,
    );

    fireEvent.click(await screen.findByTestId("select-row-101"));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Inactivar" }));

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith("/v1/produccion/101");
    });

    expect(await screen.findByTestId("mock-snackbar")).toHaveTextContent(
      "Producción eliminada correctamente.",
    );

    await waitFor(() => {
      const produccionCalls = axios.get.mock.calls.filter(([url]) => url === "/v1/produccion");
      expect(produccionCalls.length).toBeGreaterThanOrEqual(2);
    });

    expect(screen.queryByTestId("select-row-101")).not.toBeInTheDocument();
  });

  it("muestra el mensaje del backend cuando la eliminación falla y conserva la selección", async () => {
    axios.delete.mockRejectedValueOnce({
      response: {
        status: 409,
        data: { detail: "La producción no puede inactivarse en este momento." },
      },
    });

    render(
      <ThemeProvider theme={theme}>
        <Produccion />
      </ThemeProvider>,
    );

    fireEvent.click(await screen.findByTestId("select-row-101"));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(screen.getByRole("button", { name: "Inactivar" }));

    expect(await screen.findByTestId("mock-snackbar")).toHaveTextContent(
      "La producción no puede inactivarse en este momento.",
    );
    await waitFor(() => {
      expect(screen.queryByText("Eliminar producción")).not.toBeInTheDocument();
    });
    expect(screen.getByTestId("select-row-101")).toBeInTheDocument();
  });
});
