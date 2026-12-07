import React from "react";
import { beforeAll, afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { MemoryRouter } from "react-router-dom";
import Login from "../../features/seguridad/Login.jsx";
import Register from "../../features/seguridad/Register.jsx";

const navigateMock = vi.fn();

// Helper to render with theme mode
const renderWithTheme = (ui, mode = "light") => {
  const theme = createTheme({
    palette: {
      mode,
      primary: { main: "#0F2327" },
      background: { paper: mode === "dark" ? "#1B1F22" : "#fff" },
      text: { primary: mode === "dark" ? "#E0E0E0" : "#2B3445" },
    },
  });
  return render(
    <MemoryRouter>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </MemoryRouter>,
  );
};

// Mock useNavigate from react-router-dom
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

describe("Issue #288 - Auth links dark mode and navigation", () => {
  beforeAll(async () => {
    const { i18nReady } = await import("../../i18n.js");
    await i18nReady;
  });

  afterEach(async () => {
    const { default: i18n } = await import("../../i18n.js");
    await i18n.changeLanguage("es");
  });

  it("Login: clicking register link navigates to the register route", () => {
    navigateMock.mockReset();
    renderWithTheme(<Login />);

    // In English default test-setup i18n it's "Register here" or in Spanish "Regístrate aquí"
    const registerLink = screen.getByRole("button", { name: /(regístrate aquí|register here)/i });
    expect(registerLink).toBeInTheDocument();

    fireEvent.click(registerLink);
    expect(navigateMock).toHaveBeenCalledWith("/registro");
  });

  it("Register: clicking login link navigates to the login route", () => {
    navigateMock.mockReset();
    renderWithTheme(<Register />);

    const loginLink = screen.getByRole("button", { name: /(inicia sesión aquí|login here)/i });
    expect(loginLink).toBeInTheDocument();

    fireEvent.click(loginLink);
    expect(navigateMock).toHaveBeenCalledWith("/login");
  });

  it("Login: links in dark mode do not use #0F2327 (dark text on dark card)", () => {
    renderWithTheme(<Login />, "dark");

    const forgotBtn = screen.getByRole("button", { name: /(¿olvidaste tu contraseña\?|forgot your password\?)/i });
    const registerLink = screen.getByRole("button", { name: /(regístrate aquí|register here)/i });

    expect(forgotBtn).toHaveStyle({ color: "rgb(224, 224, 224)" });
    expect(registerLink).toHaveStyle({ color: "rgb(224, 224, 224)" });
  });

  it("Register: link in dark mode does not use #0F2327 (dark text on dark card)", () => {
    renderWithTheme(<Register />, "dark");

    const loginLink = screen.getByRole("button", { name: /(inicia sesión aquí|login here)/i });
    expect(loginLink).toHaveStyle({ color: "rgb(224, 224, 224)" });
  });
});
