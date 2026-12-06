/*=============================================================================
 Nombre del archivo : DashboardSectionPage.jsx
 Descripcion        : Página hija para secciones agrupadas del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea la ruta hija para      |
 |            |         |                      | secciones del dashboard.    |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";

import Contenido from "@/components/dashboard/Contenido.jsx";
import DashboardSectionContent from "@/components/dashboard/DashboardSectionContent.jsx";
import { resolveDashboardSection } from "@/routes/dashboardRouting.js";

export default function DashboardSectionPage() {
  const navigate = useNavigate();
  const { dashboardSection = "" } = useParams();
  const { menuItems = [] } = useOutletContext();

  const section = resolveDashboardSection(menuItems, dashboardSection);

  if (!section?.children?.length) {
    return <Contenido />;
  }

  return (
    <DashboardSectionContent
      parentMenuId={section.id}
      children={section.children}
      onOpenModule={(moduleId) => navigate(`/${moduleId}`)}
    />
  );
}
