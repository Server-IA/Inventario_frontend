/*=============================================================================
 Nombre del archivo : DashboardHomePage.jsx
 Descripcion        : Página inicial del dashboard protegido.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea la ruta hija de inicio |
 |            |         |                      | para el dashboard.          |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import { Navigate, useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Contenido from "@/components/dashboard/Contenido.jsx";
import { resolveDashboardStartPath } from "@/routes/dashboardRouting.js";

export default function DashboardHomePage() {
  const { menuItems = [] } = useOutletContext();
  const { t } = useTranslation();
  const startPath = resolveDashboardStartPath(menuItems);

  if (!menuItems.length) {
    return <Contenido />;
  }

  if (startPath) {
    return <Navigate to={startPath} replace />;
  }

  return <Contenido>{t("common.noAvailableModules", { defaultValue: "No hay módulos disponibles para tu contexto." })}</Contenido>;
}
