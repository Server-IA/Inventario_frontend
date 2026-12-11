import React from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import i18n from "@/i18n.js";
import RoleSwitcherModal from "@/features/perfil/RoleSwitcherModal.jsx";
import { ThemeToggleProvider } from "@/theme/ThemeToggleProvider.jsx";
import {
  fetchContextSearchResults,
  getStoredContextAssignments,
  switchSessionContext,
} from "@/features/perfil/contextSwitcher.utils.js";

vi.mock("@/features/perfil/contextSwitcher.utils.js", () => ({
  fetchContextSearchResults: vi.fn(),
  getStoredContextAssignments: vi.fn(),
  switchSessionContext: vi.fn(),
}));

const renderModal = (props = {}) =>
  render(
    <ThemeToggleProvider>
      <RoleSwitcherModal
        open
        onClose={vi.fn()}
        onSwitched={vi.fn()}
        {...props}
      />
    </ThemeToggleProvider>,
  );

const seedSession = () => {
  localStorage.setItem("token", "fake-token");
  localStorage.setItem("token_expiration", String(Date.now() + 60_000));
  localStorage.setItem("empresaId", "1");
  localStorage.setItem("rolId", "2");
  localStorage.setItem("empresaNombre", "Coagrohuila Central");
  localStorage.setItem("rolNombre", "Administrador de Empresa");
};

const assignments = [
  {
    empresaId: 1,
    rolId: 2,
    empresaNombre: "Coagrohuila Central",
    rolNombre: "Administrador de Empresa",
    rolDescripcion: "Gestiona la operación principal",
    rolCodigo: "ADM",
  },
  {
    empresaId: 1,
    rolId: 7,
    empresaNombre: "Coagrohuila Central",
    rolNombre: "Operario de Campo",
    rolDescripcion: "Ejecuta labores agrícolas",
    rolCodigo: "OPE",
  },
  {
    empresaId: 3,
    rolId: 9,
    empresaNombre: "Coagrohuila Norte",
    rolNombre: "Auditor",
    rolDescripcion: "Revisa el cumplimiento del proceso",
    rolCodigo: "AUD",
  },
];

const buildSearchResponse = (companies = []) => ({
  consulta: "",
  totalEmpresas: companies.length,
  sinResultados: companies.length === 0,
  mensaje:
    companies.length === 0
      ? "No se encontraron empresas o roles que coincidan con la búsqueda."
      : null,
  administradorSistema: false,
  indicativoAdministradorSistema: "",
  empresas: companies,
});

const searchCompanies = [
  {
    empresaId: 1,
    empresaNombre: "Coagrohuila Central",
    isCurrent: true,
    roleCount: 2,
    roles: [
      {
        empresaId: 1,
        rolId: 2,
        rolNombre: "Administrador de Empresa",
        rolDescripcion: "Gestiona la operación principal",
        rolCodigo: "ADM",
        enUso: true,
      },
      {
        empresaId: 1,
        rolId: 7,
        rolNombre: "Operario de Campo",
        rolDescripcion: "Ejecuta labores agrícolas",
        rolCodigo: "OPE",
        enUso: false,
      },
    ],
  },
  {
    empresaId: 3,
    empresaNombre: "Coagrohuila Norte",
    isCurrent: false,
    roleCount: 1,
    roles: [
      {
        empresaId: 3,
        rolId: 9,
        rolNombre: "Auditor",
        rolDescripcion: "Revisa el cumplimiento del proceso",
        rolCodigo: "AUD",
        enUso: false,
      },
    ],
  },
  {
    empresaId: 4,
    empresaNombre: "Café del Sur",
    isCurrent: false,
    roleCount: 1,
    roles: [
      {
        empresaId: 4,
        rolId: 11,
        rolNombre: "Gestor Comercial",
        rolDescripcion: "Gestiona ventas y cartera",
        rolCodigo: "GCO",
        enUso: false,
      },
    ],
  },
];

const systemAdminSearchCompanies = [
  {
    empresaId: 1,
    empresaNombre: "Empresa Plataforma",
    isCurrent: true,
    roleCount: 1,
    roles: [
      {
        empresaId: 1,
        rolId: 1,
        rolNombre: "Administrador del Sistema",
        rolDescripcion: "Administra la plataforma completa",
        rolCodigo: "ROLE_ADMINISTRADOR_SISTEMA",
        enUso: true,
      },
    ],
  },
  {
    empresaId: 27,
    empresaNombre: "Agroinsumos del Caribe",
    isCurrent: false,
    roleCount: 1,
    roles: [
      {
        empresaId: 27,
        rolId: 1,
        rolNombre: "Administrador del Sistema",
        rolDescripcion: "Administra la plataforma completa",
        rolCodigo: "ROLE_ADMINISTRADOR_SISTEMA",
        enUso: false,
      },
    ],
  },
  {
    empresaId: 41,
    empresaNombre: "Cultivos del Pacífico",
    isCurrent: false,
    roleCount: 1,
    roles: [
      {
        empresaId: 41,
        rolId: 1,
        rolNombre: "Administrador del Sistema",
        rolDescripcion: "Administra la plataforma completa",
        rolCodigo: "ROLE_ADMINISTRADOR_SISTEMA",
        enUso: false,
      },
    ],
  },
];

describe("HU-046.3 - modal de cambio de contexto", () => {
  beforeAll(async () => {
    if (!window.matchMedia) {
      window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    }

    const { i18nReady } = await import("@/i18n.js");
    await i18nReady;
  });

  beforeEach(async () => {
    localStorage.clear();
    seedSession();
    fetchContextSearchResults.mockReset();
    getStoredContextAssignments.mockReset();
    switchSessionContext.mockReset();
    getStoredContextAssignments.mockReturnValue(assignments);
    fetchContextSearchResults.mockResolvedValue(buildSearchResponse(searchCompanies));
    await i18n.changeLanguage("es");
  });

  it("muestra la empresa actual primero, marca Actual y deja deshabilitado el botón si no hay cambio", async () => {
    renderModal();

    expect(
      await screen.findByRole("button", { name: /Coagrohuila Central/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Actual/i)).toBeInTheDocument();
    expect(screen.getByText(/En uso/i)).toBeInTheDocument();
    expect(screen.getByText(/2 roles disponibles/i)).toBeInTheDocument();

    const confirmButton = screen.getByRole("button", {
      name: /Ya estás en este contexto/i,
    });

    expect(confirmButton).toBeDisabled();
  });

  it("actualiza el resumen y el botón cuando el usuario selecciona otro contexto", async () => {
    renderModal();

    fireEvent.click(await screen.findByRole("button", { name: /Coagrohuila Norte/i }));
    fireEvent.click((await screen.findAllByRole("button", { name: /Auditor/i }))[0]);

    expect(screen.getByText(/^Nuevo$/i)).toBeInTheDocument();
    expect(screen.getByText(/Coagrohuila Norte · Auditor/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Cambiar a Auditor/i }),
    ).toBeEnabled();
  });

  it("cambia el contexto seleccionado desde el modal", async () => {
    const onClose = vi.fn();
    const onSwitched = vi.fn();
    switchSessionContext.mockResolvedValue({ token: "nuevo-token" });

    renderModal({ onClose, onSwitched });

    fireEvent.click(await screen.findByRole("button", { name: /Coagrohuila Norte/i }));
    fireEvent.click((await screen.findAllByRole("button", { name: /Auditor/i }))[0]);
    fireEvent.click(await screen.findByRole("button", { name: /Cambiar a Auditor/i }));

    await waitFor(() => {
      expect(switchSessionContext).toHaveBeenCalledWith({
        empresaId: 3,
        rolId: 9,
        rememberAsDefault: false,
        contextMeta: {
          empresaNombre: "Coagrohuila Norte",
          rolNombre: "Auditor",
        },
      });
    });

    expect(onSwitched).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("permite guardar el contexto actual como predeterminado cuando el usuario marca la opción", async () => {
    switchSessionContext.mockResolvedValue({ token: "nuevo-token" });

    renderModal();

    const rememberCheckbox = await screen.findByRole("checkbox", {
      name: /Usar este contexto por defecto al iniciar sesión/i,
    });
    fireEvent.click(rememberCheckbox);

    const confirmButton = screen.getByRole("button", {
      name: /Guardar contexto predeterminado/i,
    });

    expect(confirmButton).toBeEnabled();
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(switchSessionContext).toHaveBeenCalledWith({
        empresaId: 1,
        rolId: 2,
        rememberAsDefault: true,
        contextMeta: {
          empresaNombre: "Coagrohuila Central",
          rolNombre: "Administrador de Empresa",
        },
      });
    });
  });

  it("marca el cambio de contexto como predeterminado solo cuando el usuario lo solicita", async () => {
    switchSessionContext.mockResolvedValue({ token: "nuevo-token" });

    renderModal();

    fireEvent.click(await screen.findByRole("button", { name: /Coagrohuila Norte/i }));
    fireEvent.click((await screen.findAllByRole("button", { name: /Auditor/i }))[0]);
    fireEvent.click(
      await screen.findByRole("checkbox", {
        name: /Usar este contexto por defecto al iniciar sesión/i,
      }),
    );
    fireEvent.click(
      await screen.findByRole("button", {
        name: /Cambiar a Auditor y guardar como predeterminado/i,
      }),
    );

    await waitFor(() => {
      expect(switchSessionContext).toHaveBeenCalledWith({
        empresaId: 3,
        rolId: 9,
        rememberAsDefault: true,
        contextMeta: {
          empresaNombre: "Coagrohuila Norte",
          rolNombre: "Auditor",
        },
      });
    });
  });
});

describe("HU-046.4 - buscar empresa o rol", () => {
  beforeEach(async () => {
    localStorage.clear();
    seedSession();
    fetchContextSearchResults.mockReset();
    getStoredContextAssignments.mockReset();
    switchSessionContext.mockReset();
    getStoredContextAssignments.mockReturnValue([
      ...assignments,
      {
        empresaId: 4,
        rolId: 11,
        empresaNombre: "Café del Sur",
        rolNombre: "Gestor Comercial",
        rolDescripcion: "Gestiona ventas y cartera",
        rolCodigo: "GCO",
      },
    ]);
    fetchContextSearchResults.mockImplementation(async (query = "") => {
      const normalized = String(query || "").toLowerCase();

      if (!normalized) {
        return buildSearchResponse(searchCompanies);
      }

      if (normalized === "cafe") {
        return buildSearchResponse([searchCompanies[2]]);
      }

      if (normalized === "auditor") {
        return buildSearchResponse([searchCompanies[1]]);
      }

      return buildSearchResponse([]);
    });
    await i18n.changeLanguage("es");
  });

  it("filtra empresas por nombre sin distinguir mayúsculas ni tildes", async () => {
    renderModal();

    const searchInput = await screen.findByPlaceholderText(/Buscar empresa o rol/i);
    fireEvent.change(searchInput, { target: { value: "CAFE" } });

    await waitFor(() => {
      expect(fetchContextSearchResults).toHaveBeenLastCalledWith("cafe");
    });

    expect(await screen.findByRole("button", { name: /Café del Sur/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Coagrohuila Central/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Coagrohuila Norte/i })).not.toBeInTheDocument();
  });

  it("muestra las empresas que tienen un rol cuyo nombre coincide con la búsqueda", async () => {
    renderModal();

    const searchInput = await screen.findByPlaceholderText(/Buscar empresa o rol/i);
    fireEvent.change(searchInput, { target: { value: "auditor" } });

    await waitFor(() => {
      expect(fetchContextSearchResults).toHaveBeenLastCalledWith("auditor");
    });

    expect(await screen.findByRole("button", { name: /Coagrohuila Norte/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Coagrohuila Central/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Café del Sur/i })).not.toBeInTheDocument();
  });

  it("muestra un mensaje informativo cuando no hay resultados", async () => {
    renderModal();

    const searchInput = await screen.findByPlaceholderText(/Buscar empresa o rol/i);
    fireEvent.change(searchInput, { target: { value: "sin coincidencias" } });

    await waitFor(() => {
      expect(fetchContextSearchResults).toHaveBeenLastCalledWith("sin coincidencias");
    });

    expect(
      (await screen.findAllByText(/No se encontraron empresas o roles que coincidan con la búsqueda/i))
        .length,
    ).toBeGreaterThan(0);
  });

  it("restaura todas las empresas cuando se limpia la búsqueda", async () => {
    renderModal();

    const searchInput = await screen.findByPlaceholderText(/Buscar empresa o rol/i);
    fireEvent.change(searchInput, { target: { value: "auditor" } });
    await waitFor(() => {
      expect(fetchContextSearchResults).toHaveBeenLastCalledWith("auditor");
    });

    expect(await screen.findByRole("button", { name: /Coagrohuila Norte/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Coagrohuila Central/i })).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });

    await waitFor(() => {
      expect(fetchContextSearchResults).toHaveBeenLastCalledWith("");
    });

    expect(await screen.findByRole("button", { name: /Coagrohuila Central/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Coagrohuila Norte/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Café del Sur/i })).toBeInTheDocument();
  });
});

describe("HU-046.5 - cambiar de contexto como Administrador del Sistema", () => {
  beforeEach(async () => {
    localStorage.clear();
    localStorage.setItem("token", "fake-token");
    localStorage.setItem("token_expiration", String(Date.now() + 60_000));
    localStorage.setItem("empresaId", "1");
    localStorage.setItem("rolId", "1");
    localStorage.setItem("empresaNombre", "Empresa Plataforma");
    localStorage.setItem("rolNombre", "Administrador del Sistema");

    fetchContextSearchResults.mockReset();
    getStoredContextAssignments.mockReset();
    switchSessionContext.mockReset();
    getStoredContextAssignments.mockReturnValue([
      {
        empresaId: 1,
        rolId: 1,
        empresaNombre: "Empresa Plataforma",
        rolNombre: "Administrador del Sistema",
        rolDescripcion: "Administra la plataforma completa",
        rolCodigo: "ROLE_ADMINISTRADOR_SISTEMA",
      },
    ]);
    fetchContextSearchResults.mockResolvedValue({
      consulta: "",
      totalEmpresas: 3,
      sinResultados: false,
      mensaje: null,
      administradorSistema: true,
      indicativoAdministradorSistema:
        "Administrador del Sistema: puedes cambiar a cualquier empresa activa.",
      empresas: systemAdminSearchCompanies,
    });
    await i18n.changeLanguage("es");
  });

  it("muestra el indicativo de administrador y el total de empresas activas del sistema", async () => {
    renderModal();

    expect(
      await screen.findByText(
        /Administrador del Sistema: puedes cambiar a cualquier empresa activa/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/puedes cambiar a cualquier empresa activa/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/3 empresas/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: /Agroinsumos del Caribe/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Cultivos del Pacífico/i }),
    ).toBeInTheDocument();
  });

  it("permite cambiar a una empresa sin asignación directa usando el rol Administrador del Sistema", async () => {
    const onClose = vi.fn();
    const onSwitched = vi.fn();
    switchSessionContext.mockResolvedValue({ token: "nuevo-token" });

    renderModal({ onClose, onSwitched });

    fireEvent.click(
      await screen.findByRole("button", { name: /Agroinsumos del Caribe/i }),
    );
    fireEvent.click(
      (await screen.findAllByRole("button", { name: /Administrador del Sistema/i }))[1],
    );
    fireEvent.click(
      await screen.findByRole("button", {
        name: /Cambiar a Administrador del Sistema/i,
      }),
    );

    await waitFor(() => {
      expect(switchSessionContext).toHaveBeenCalledWith({
        empresaId: 27,
        rolId: 1,
        rememberAsDefault: false,
        contextMeta: {
          empresaNombre: "Agroinsumos del Caribe",
          rolNombre: "Administrador del Sistema",
        },
      });
    });

    expect(onSwitched).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("no muestra el indicativo cuando backend informa que el usuario no es Administrador del Sistema", async () => {
    fetchContextSearchResults.mockResolvedValue({
      consulta: "",
      totalEmpresas: 1,
      sinResultados: false,
      mensaje: null,
      administradorSistema: false,
      indicativoAdministradorSistema: "",
      empresas: [systemAdminSearchCompanies[0]],
    });

    renderModal();

    expect(
      await screen.findByRole("button", { name: /Empresa Plataforma/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/puedes cambiar a cualquier empresa activa/i),
    ).not.toBeInTheDocument();
  });
});
