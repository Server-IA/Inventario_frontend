import { describe, expect, it } from "vitest";
import {
  buildDashboardModuleRouteKeys,
  buildDashboardModulePath,
  buildDashboardModulePaths,
  findDashboardModuleParents,
  getPathSegments,
  getPathKey,
  resolveDashboardEntryRoute,
  resolveDashboardModuleKey,
  resolveDashboardStartPath,
  resolveDashboardSection,
  resolveRouteSelection,
  validateDashboardModuleRoute,
} from "@/routes/dashboardRouting.js";
import { getDashboardIconComponent } from "@/routes/dashboardIconRegistry.js";
import { adaptDashboardMenuData } from "@/routes/dashboardMenu.js";
import moduleRegistry from "@/routes/moduleRegistry.js";
import { cardImage } from "../dashboard/Navigator2.jsx";

describe("Navigator2 module registry", () => {
  it("registers the backend menu id for indirect cost types", () => {
    expect(moduleRegistry["tipo-costo-indirecto"]).toBeTruthy();
  });

  it("builds card image routes under the configured /inventario base", () => {
    expect(cardImage("persona.webp", "/inventario/")).toBe(
      "/inventario/images/cards/persona.webp",
    );
    expect(cardImage("inventario.webp", "/inventario")).toBe(
      "/inventario/images/cards/inventario.webp",
    );
  });

  it("extracts the active module key from routed paths", () => {
    expect(getPathKey("/inventario/localizacion_geografica", "/inventario")).toBe(
      "localizacion_geografica",
    );
    expect(getPathSegments("/inventario/Inventario/Inventario", "/inventario")).toEqual([
      "Inventario",
      "Inventario",
    ]);
    expect(getPathKey("/empresa")).toBe("empresa");
    expect(getPathKey("/")).toBe("");
  });

  it("resolves child modules from the current URL before local storage", () => {
    const items = [
      {
        id: "Seguridad",
        children: [{ id: "Usuario" }],
      },
      {
        id: "Parametrizacion",
        children: [{ id: "localizacion_geografica" }],
      },
    ];

    expect(resolveRouteSelection(items, "/Usuario")).toBeNull();

    expect(resolveRouteSelection(items, "/Parametrizacion")).toEqual({
      selectedMenu: "Parametrizacion",
      activeModule: null,
      parentMenuId: "Parametrizacion",
      showSubmenu: true,
    });

    expect(resolveRouteSelection(items, "/Seguridad/Usuario")).toEqual({
      selectedMenu: "Seguridad",
      activeModule: "Usuario",
      parentMenuId: "Seguridad",
      showSubmenu: false,
    });
  });

  it("resolves dashboard modules that already have a registered component", () => {
    expect(resolveDashboardModuleKey("/tipo-costo-indirecto", moduleRegistry)).toBe(
      "tipo-costo-indirecto",
    );
    expect(resolveDashboardModuleKey("/Seguridad", moduleRegistry)).toBeNull();
  });

  it("resolves known dashboard icons and falls back for unknown names", () => {
    expect(getDashboardIconComponent("Public")).toBeTruthy();
    expect(getDashboardIconComponent("IconoInexistente")).toBeTruthy();
  });

  it("builds declarative dashboard paths from the central module registry", () => {
    const dashboardPaths = buildDashboardModulePaths(moduleRegistry);
    const dashboardRouteKeys = buildDashboardModuleRouteKeys(moduleRegistry);

    expect(dashboardPaths).toContain("/tipo-costo-indirecto");
    expect(dashboardPaths).toContain("/Usuario");
    expect(dashboardRouteKeys).toContain("tipo-costo-indirecto");
    expect(dashboardRouteKeys).toContain("Usuario");
    expect(buildDashboardModulePath("Inventario", "Inventario")).toBe(
      "/Inventario/Inventario",
    );
    expect(buildDashboardModulePath("Usuario", "Seguridad")).toBe(
      "/Seguridad/Usuario",
    );
  });

  it("adapts backend menu data with injected and filtered dashboard modules", () => {
    const adapted = adaptDashboardMenuData([
      {
        nombre: "Seguridad",
        icono: "Security",
        modulos: [],
      },
      {
        nombre: "Parametrización",
        icono: "Tune",
        modulos: [
          { id: "pais", nombre: "Pais", icono: "Public", url: "/api/v1/pais" },
        ],
      },
    ]);

    const seguridad = adapted.find((item) => item.id === "Seguridad");
    const parametrizacion = adapted.find((item) => item.id === "Parametrización");

    expect(seguridad?.children.some((child) => child.id === "Usuario")).toBe(true);
    expect(parametrizacion?.children.some((child) => child.id === "pais")).toBe(false);
    expect(
      parametrizacion?.children.some(
        (child) => child.id === "localizacion_geografica",
      ),
    ).toBe(true);
  });

  it("resolves grouped sections from the shared menu source", () => {
    const menuItems = [
      {
        id: "Inventario",
        children: [{ id: "kardex" }],
      },
      {
        id: "Seguridad",
        children: [{ id: "Usuario" }],
      },
    ];

    expect(resolveDashboardSection(menuItems, "Inventario")).toEqual(menuItems[0]);
    expect(resolveDashboardSection(menuItems, "Usuario")).toBeNull();
  });

  it("keeps the section route and the module route separated for inventory", () => {
    const menuItems = [{ id: "Inventario", children: [{ id: "Inventario" }] }];

    expect(resolveDashboardSection(menuItems, "Inventario")).toEqual(menuItems[0]);
    expect(resolveRouteSelection(menuItems, "/Inventario/Inventario")).toEqual({
      selectedMenu: "Inventario",
      activeModule: "Inventario",
      parentMenuId: "Inventario",
      showSubmenu: false,
    });
  });

  it("does not reassign a mismatched section/module URL to another menu implicitly", () => {
    const menuItems = [
      { id: "Inventario", children: [{ id: "Inventario" }] },
      { id: "Seguridad", children: [{ id: "Usuario" }] },
    ];

    expect(resolveRouteSelection(menuItems, "/Inventario/Usuario")).toBeNull();
    expect(findDashboardModuleParents(menuItems, "Usuario")).toEqual([menuItems[1]]);
    expect(validateDashboardModuleRoute(menuItems, "Inventario", "Usuario")).toEqual({
      type: "not_found",
      canonicalPath: null,
    });
  });

  it("treats incomplete child routes as not found", () => {
    const menuItems = [
      { id: "Inventario", children: [{ id: "Inventario" }] },
      { id: "Seguridad", children: [{ id: "Usuario" }] },
    ];

    expect(resolveDashboardEntryRoute(menuItems, "Usuario")).toEqual({
      type: "not_found",
      canonicalPath: null,
    });
  });

  it("skips empty sections and never authorizes a matching module by name alone", () => {
    const menuItems = [
      { id: "Inventario", children: [] },
      { id: "Seguridad", children: [{ id: "Usuario" }] },
    ];

    expect(resolveDashboardStartPath(menuItems)).toBe("/Seguridad");
    expect(validateDashboardModuleRoute(menuItems, "Inventario", "Inventario").type).toBe("not_found");
    expect(resolveRouteSelection(menuItems, "/Inventario/Inventario")).toBeNull();
    expect(resolveDashboardStartPath([menuItems[0]])).toBeNull();
  });

  it("resolves a valid initial dashboard destination when entering the protected root", () => {
    const menuItems = [
      { id: "Seguridad", children: [{ id: "Usuario" }] },
      { id: "Inventario", children: [{ id: "Inventario" }] },
    ];

    expect(resolveDashboardStartPath(menuItems)).toBe("/Seguridad");
  });
});
