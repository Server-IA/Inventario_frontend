import React from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import AppBarComponent from "@/components/dashboard/AppBarComponent.jsx";
import http from "@/lib/http.js";
import i18n from "@/i18n.js";
import { ThemeToggleProvider } from "@/theme/ThemeToggleProvider.jsx";

vi.mock("@/features/perfil/RoleSwitcherModal.jsx", () => ({
  default: () => null,
}));

vi.mock("@/lib/http.js", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const renderAppBar = () =>
  render(
    <MemoryRouter>
      <ThemeToggleProvider>
        <AppBarComponent isAuthenticated setIsAuthenticated={vi.fn()} />
      </ThemeToggleProvider>
    </MemoryRouter>,
  );

const seedSession = ({
  nombrePersona = "Ana QA",
  empresaId = 1,
  rolId = 2,
  empresaNombre = "Coagrohuila Central",
  rolNombre = "Administrador de Empresa",
  rolesByCompany = [
    {
      empresaId,
      rolId,
      empresaNombre,
      rolNombre,
    },
  ],
} = {}) => {
  localStorage.setItem("token", "fake-token");
  localStorage.setItem("token_expiration", String(Date.now() + 60_000));
  localStorage.setItem("nombrePersona", nombrePersona);
  localStorage.setItem("empresaId", String(empresaId));
  localStorage.setItem("rolId", String(rolId));
  localStorage.setItem("empresaNombre", empresaNombre);
  localStorage.setItem("rolesByCompany", JSON.stringify(rolesByCompany));
  localStorage.removeItem("rolNombre");
};

const mockQuickOptions = ({
  empresaId = 1,
  rolId = 2,
  empresaNombre = "Coagrohuila Central",
  rolNombre = "Administrador de Empresa",
  availableRolesInCurrentCompany = [],
  recentCompanies = [],
} = {}) => ({
  currentContext: {
    empresaId,
    rolId,
    empresaNombre,
    rolNombre,
  },
  availableRolesInCurrentCompany,
  recentCompanies,
});

describe("HU-046.1 - contexto activo en barra superior", () => {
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
    http.get.mockReset();
    http.post.mockReset();
    await i18n.changeLanguage("es");
  });

  it("muestra la empresa y el rol activos en la barra superior", async () => {
    seedSession();
    http.get.mockResolvedValue({
      data: mockQuickOptions({
        availableRolesInCurrentCompany: [{ rolId: 2, rolNombre: "Administrador de Empresa" }],
      }),
    });

    renderAppBar();

    const selector = await screen.findByRole("button", { name: /Coagrohuila Central/i });
    expect(selector).toBeInTheDocument();
    expect(screen.getAllByText(/Administrador de Empresa/i).length).toBeGreaterThan(0);
    expect(http.get).toHaveBeenCalled();
    expect(String(http.get.mock.calls[0][0])).toMatch(/\/auth\/context\/quick-options$/);
    expect(String(http.get.mock.calls[0][0])).not.toContain("/api/auth/");
  });

  it("separa el selector de contexto del menú del usuario y muestra las secciones del desplegable", async () => {
    seedSession({
      rolesByCompany: [
        {
          empresaId: 1,
          rolId: 2,
          empresaNombre: "Coagrohuila Central",
          rolNombre: "Administrador de Empresa",
        },
        {
          empresaId: 1,
          rolId: 7,
          empresaNombre: "Coagrohuila Central",
          rolNombre: "Operario de Campo",
        },
        {
          empresaId: 2,
          rolId: 5,
          empresaNombre: "Coagrohuila Sur",
          rolNombre: "Supervisor",
        },
      ],
    });
    http.get.mockResolvedValue({
      data: mockQuickOptions({
        availableRolesInCurrentCompany: [
          { rolId: 2, rolNombre: "Administrador de Empresa" },
          { rolId: 7, rolNombre: "Operario de Campo" },
        ],
        recentCompanies: [
          {
            empresaId: 2,
            empresaNombre: "Coagrohuila Sur",
            preferredRolId: 5,
            preferredRolNombre: "Supervisor",
          },
        ],
      }),
    });

    renderAppBar();

    const contextButton = await screen.findByRole("button", {
      name: /Coagrohuila Central/i,
    });
    const userButton = screen.getByRole("button", { name: /Ana QA/i });

    expect(contextButton).toBeInTheDocument();
    expect(userButton).toBeInTheDocument();

    fireEvent.click(contextButton);

    expect(await screen.findByText(/Cambiar rol/i)).toBeInTheDocument();
    expect(screen.getByText(/Otras empresas/i)).toBeInTheDocument();
    expect(screen.getByText(/Ver todas las empresas y roles/i)).toBeInTheDocument();
    expect(screen.getByText(/Operario de Campo/i)).toBeInTheDocument();
    expect(screen.getByText(/Coagrohuila Sur/i)).toBeInTheDocument();

    fireEvent.click(userButton);

    await waitFor(() => {
      expect(
        screen.queryByRole("menuitem", { name: /Cambiar empresa\/rol/i }),
      ).not.toBeInTheDocument();
    });
  });

  it("muestra el indicativo de acceso total cuando el rol activo es Administrador del Sistema", async () => {
    seedSession({
      rolId: 1,
      rolNombre: "ROLE_ADMINISTRADOR_SISTEMA",
    });
    http.get.mockResolvedValue({
      data: mockQuickOptions({
        rolId: 1,
        rolNombre: "ROLE_ADMINISTRADOR_SISTEMA",
        availableRolesInCurrentCompany: [
          { rolId: 1, rolNombre: "ROLE_ADMINISTRADOR_SISTEMA" },
        ],
      }),
    });

    renderAppBar();

    fireEvent.click(
      await screen.findByRole("button", {
        name: /Coagrohuila Central/i,
      }),
    );

    expect((await screen.findAllByText(/ROLE_ADMINISTRADOR_SISTEMA/i)).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Acceso a todas las empresas/i).length).toBeGreaterThan(0);
  });

  it("muestra el contexto actual sin opciones de cambio cuando el usuario solo tiene un contexto", async () => {
    seedSession();
    http.get.mockResolvedValue({
      data: {
        ...mockQuickOptions(),
        hasSingleContext: true,
        availableRolesInCurrentCompany: [{ rolId: 2, rolNombre: "Administrador de Empresa" }],
        recentCompanies: [],
      },
    });

    renderAppBar();

    fireEvent.click(await screen.findByRole("button", { name: /Coagrohuila Central/i }));

    expect(await screen.findByText(/^Contexto activo$/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Coagrohuila Central/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/solo tiene un contexto disponible actualmente/i),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.queryByRole("menuitem", { name: /Cambiar empresa\/rol/i }),
      ).not.toBeInTheDocument();
    });
  });

  it("usa quick-options para mostrar empresas recientes y abrir selector de rol cuando backend lo indique", async () => {
    seedSession({
      rolesByCompany: [
        {
          empresaId: 1,
          rolId: 2,
          empresaNombre: "Coagrohuila Central",
          rolNombre: "Administrador de Empresa",
        },
        {
          empresaId: 3,
          rolId: 9,
          empresaNombre: "Coagrohuila Norte",
          rolNombre: "Auditor",
        },
      ],
    });
    http.get.mockResolvedValue({
      data: mockQuickOptions({
        availableRolesInCurrentCompany: [{ rolId: 2, rolNombre: "Administrador de Empresa" }],
        recentCompanies: [
          {
            empresaId: 3,
            empresaNombre: "Coagrohuila Norte",
            shouldOpenRoleSelector: true,
          },
        ],
      }),
    });

    renderAppBar();

    fireEvent.click(
      await screen.findByRole("button", {
        name: /Coagrohuila Central/i,
      }),
    );

    expect(await screen.findByText(/Coagrohuila Norte/i)).toBeInTheDocument();
    expect(screen.getByText(/Selecciona el rol para esta empresa/i)).toBeInTheDocument();
  });
});
