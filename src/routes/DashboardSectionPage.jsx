/*=============================================================================
 Nombre del archivo : DashboardSectionPage.jsx
 Descripcion        : Página hija que resuelve secciones y módulos del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea la ruta hija para      |
 |            |         |                      | secciones del dashboard.    |
 +------------+---------+----------------------+-----------------------------+
| 2026-12-07 | 0.4.0   | Cesar Medina         | Prioriza secciones sobre    |
|            |         |                      | módulos cuando comparten id.|
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";

import Contenido from "@/components/dashboard/Contenido.jsx";
import DashboardSectionContent from "@/components/dashboard/DashboardSectionContent.jsx";
import { buildDashboardModulePath, resolveDashboardSection } from "@/routes/dashboardRouting.js";

export default function DashboardSectionPage() {
  const navigate = useNavigate();
  const { dashboardEntry = "" } = useParams();
  const { menuItems = [] } = useOutletContext();
  const section = resolveDashboardSection(menuItems, dashboardEntry);

  if (section?.children?.length) {
    return (
      <DashboardSectionContent
        parentMenuId={section.id}
        children={section.children}
        onOpenModule={(moduleId, parentMenuId) =>
          navigate(buildDashboardModulePath(moduleId, parentMenuId))
        }
      />
    );
  }

  return <Contenido />;
}
