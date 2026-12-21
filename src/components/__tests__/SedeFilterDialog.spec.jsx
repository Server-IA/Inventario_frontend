import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material/styles";
import { MemoryRouter } from "react-router-dom";
import { buildTheme } from "@/theme/ThemeToggleProvider.jsx";
import axios from "@/lib/http.js";

vi.mock("@/lib/http.js", () => ({
  default: { get: vi.fn(), delete: vi.fn() },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, fallback) => (typeof fallback === "string" ? fallback : key),
  }),
}));

vi.mock("@/components/common/CrudFilterModal", () => ({
  default: ({ open, titleKey, summaryCardSx }) =>
    open ? (
      <div data-testid="sede-filter-modal">
        <span>{titleKey}</span>
        {summaryCardSx ? <span>{titleKey}</span> : null}
      </div>
    ) : null,
}));

vi.mock("@/components/common/GridActionBar", () => ({
  default: ({ onFilters }) => <button onClick={onFilters}>Abrir filtros</button>,
}));
vi.mock("@/components/common/SectionHeader", () => ({ default: () => null }));
vi.mock("@/components/MessageSnackBar", () => ({ default: () => null }));
vi.mock("@/features/sede/SedeForm.jsx", () => ({ default: () => null }));
vi.mock("@/features/sede/SedeGrid.jsx", () => ({ default: () => null }));

import Sede from "@/features/sede/Sede.jsx";

const theme = buildTheme("light");

describe("Sede - modal de filtros", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    axios.get.mockResolvedValue({ data: [] });
  });

  it("no envía la tarjeta que repetía el título del filtro", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <Sede />
        </ThemeProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith("/v1/sede", expect.any(Object));
    });

    await user.click(screen.getByRole("button", { name: "Abrir filtros" }));

    expect(screen.getAllByText("sede.filters.title")).toHaveLength(1);
  });
});
