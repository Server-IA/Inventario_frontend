/*=============================================================================
 Nombre del archivo : dashboardRouting.js
 Descripcion        : Utilidades compartidas para resolver módulos del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Centraliza helpers de       |
 |            |         |                      | resolución de rutas del     |
 |            |         |                      | dashboard para la Fase 04.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
export const toMenuKey = (value) => String(value ?? "").trim();

export const buildDashboardModulePaths = (registry) =>
  Object.keys(registry || {}).map((moduleKey) => buildDashboardModulePath(moduleKey));

export const buildDashboardModuleRouteKeys = (registry) =>
  Object.keys(registry || {});

export const getPathSegments = (
  pathname,
  basePath =
    (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) ||
    "/",
) => {
  const rawPath = String(pathname || "/");
  const normalizedBase = String(basePath || "/").replace(/\/+$/, "");
  const pathWithoutBase =
    normalizedBase && normalizedBase !== "/" && rawPath.startsWith(normalizedBase)
      ? rawPath.slice(normalizedBase.length) || "/"
      : rawPath;
  const normalizedPath = pathWithoutBase.replace(/^\/+|\/+$/g, "");

  if (!normalizedPath) {
    return [];
  }

  return normalizedPath.split("/").filter(Boolean).map((segment) => decodeURIComponent(segment));
};

export const buildDashboardModulePath = (moduleKey, sectionKey) => {
  const normalizedModuleKey = toMenuKey(moduleKey);
  const normalizedSectionKey = toMenuKey(sectionKey);

  if (normalizedSectionKey) {
    return `/${normalizedSectionKey}/${normalizedModuleKey}`;
  }

  return `/${normalizedModuleKey}`;
};

export const getPathKey = (
  pathname,
  basePath =
    (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) ||
    "/",
) => {
  const segments = getPathSegments(pathname, basePath);

  if (!segments.length) {
    return "";
  }

  return decodeURIComponent(segments[segments.length - 1] || "");
};

export const resolveRouteSelection = (items, pathname, basePath) => {
  const segments = getPathSegments(pathname, basePath);
  const routeKey = getPathKey(pathname, basePath);

  if (!routeKey) {
    return null;
  }

  if (segments.length >= 2) {
    const parentRouteKey = toMenuKey(segments[segments.length - 2]);
    const parentMenu = items.find(
      (item) =>
        toMenuKey(item.id) === parentRouteKey &&
        item.children?.some((child) => toMenuKey(child.id) === routeKey),
    );

    if (parentMenu) {
      return {
        selectedMenu: toMenuKey(parentMenu.id),
        activeModule: routeKey,
        parentMenuId: toMenuKey(parentMenu.id),
        showSubmenu: false,
      };
    }
  }

  const directMenu = items.find((item) => toMenuKey(item.id) === routeKey);
  if (directMenu) {
    return {
      selectedMenu: toMenuKey(directMenu.id),
      activeModule: directMenu.children?.length ? null : toMenuKey(directMenu.id),
      parentMenuId: toMenuKey(directMenu.id),
      showSubmenu: Boolean(directMenu.children?.length),
    };
  }

  const parentMenu = items.find((item) =>
    item.children?.some((child) => toMenuKey(child.id) === routeKey),
  );

  if (!parentMenu) {
    return null;
  }

  return {
    selectedMenu: toMenuKey(parentMenu.id),
    activeModule: routeKey,
    parentMenuId: toMenuKey(parentMenu.id),
    showSubmenu: false,
  };
};

export const resolveDashboardModuleKey = (pathname, registry, basePath) => {
  const routeKey = getPathKey(pathname, basePath);

  if (!routeKey) {
    return null;
  }

  return registry[routeKey] ? routeKey : null;
};

export const resolveDashboardSection = (items, sectionKey) => {
  const routeSelection = resolveRouteSelection(items, `/${sectionKey}`);

  if (!routeSelection?.showSubmenu || !routeSelection.parentMenuId) {
    return null;
  }

  return (
    items.find((item) => toMenuKey(item.id) === routeSelection.parentMenuId) || null
  );
};
