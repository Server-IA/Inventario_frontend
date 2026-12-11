import React from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import i18n from "@/i18n.js";
import RoleSwitcherModal from "@/features/perfil/RoleSwitcherModal.jsx";
import { ThemeToggleProvider } from "@/theme/ThemeToggleProvider.jsx";
import {
  getStoredContextAssignments,
  switchSessionContext,
} from "@/features/perfil/contextSwitcher.utils.js";

vi.mock("@/features/perfil/contextSwitcher.utils.js", () => ({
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
    getStoredContextAssignments.mockReset();
    switchSessionContext.mockReset();
    getStoredContextAssignments.mockReturnValue(assignments);
    await i18n.changeLanguage("es");
  });

  it("muestra la empresa actual primero, marca Actual y deja deshabilitado el botón si no hay cambio", async () => {
    renderModal();

    expect(await screen.findByText(/Cambiar contexto/i)).toBeInTheDocument();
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

    fireEvent.click(screen.getByRole("button", { name: /Coagrohuila Norte/i }));
    fireEvent.click(screen.getAllByRole("button", { name: /Auditor/i })[0]);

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

    fireEvent.click(screen.getByRole("button", { name: /Coagrohuila Norte/i }));
    fireEvent.click(screen.getAllByRole("button", { name: /Auditor/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /Cambiar a Auditor/i }));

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

    expect(onSwitched).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
});
