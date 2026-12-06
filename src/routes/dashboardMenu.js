/*=============================================================================
 Nombre del archivo : dashboardMenu.js
 Descripcion        : Helpers compartidos para adaptar el menú del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Centraliza adaptación del   |
 |            |         |                      | menú backend para Fase 04.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import { toMenuKey } from "@/routes/dashboardRouting.js";

export const normalizeDashboardTipoAplicacion = (value) =>
  value === "movil" ? "movil" : "web";

export const shouldHideLegacyRoleModule = (moduleId) =>
  ["Rol_usuario", "UsuarioRoles", "UsuarioRol"].includes(toMenuKey(moduleId));

export const adaptDashboardMenuData = (data) => {
  const adapted = (Array.isArray(data) ? data : []).map((subsystem) => ({
    id: subsystem.nombre,
    text: subsystem.nombre,
    icon: subsystem.icono,
    children: (subsystem.modulos ?? []).map((moduleItem) => ({
      id: moduleItem.id,
      text: moduleItem.nombre,
      icon: moduleItem.icono,
      url: moduleItem.url,
    })),
  }));

  const seguridadIndex = adapted.findIndex((item) => toMenuKey(item.id) === "Seguridad");
  if (seguridadIndex !== -1) {
    const children = adapted[seguridadIndex].children || [];
    const exists = children.some((child) => toMenuKey(child.id) === "Usuario");
    if (!exists) {
      children.push({
        id: "Usuario",
        text: "Usuario",
        icon: "PersonOutline",
        url: "/api/v1/usuario",
      });
      adapted[seguridadIndex] = { ...adapted[seguridadIndex], children };
    }
  }

  adapted.forEach((category) => {
    if (category.children) {
      category.children = category.children.filter(
        (child) =>
          !["pais", "departamento", "municipio"].includes(
            toMenuKey(child.id).toLowerCase(),
          ) && !shouldHideLegacyRoleModule(child.id),
      );
    }
  });

  const parametrizacionIndex = adapted.findIndex((item) =>
    toMenuKey(item.id).toLowerCase().includes("parametrizaci"),
  );

  if (parametrizacionIndex !== -1) {
    const hasLocalizacion = adapted[parametrizacionIndex].children.some(
      (child) => toMenuKey(child.id) === "localizacion_geografica",
    );

    if (!hasLocalizacion) {
      adapted[parametrizacionIndex].children.push({
        id: "localizacion_geografica",
        text: "localizacionGeografica.menuTitle",
        icon: "Public",
        url: "/api/v1/localizacion_geografica",
      });
    } else {
      adapted[parametrizacionIndex].children = adapted[parametrizacionIndex].children.map(
        (child) =>
          toMenuKey(child.id) === "localizacion_geografica"
            ? { ...child, text: "localizacionGeografica.menuTitle" }
            : child,
      );
    }
  }

  return adapted;
};
