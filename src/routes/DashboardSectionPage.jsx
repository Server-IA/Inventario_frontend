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
| 2026-12-07 | 0.4.0   | Cesar Medina         | Carga traducciones de la    |
|            |         |                      | sección bajo demanda.       |
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import { Navigate, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { ensureI18nResources } from "@/i18n.js";
import Contenido from "@/components/dashboard/Contenido.jsx";
import DashboardNotFoundPage from "@/routes/DashboardNotFoundPage.jsx";
import DashboardSectionContent from "@/components/dashboard/DashboardSectionContent.jsx";
import {
  buildDashboardModulePath,
  resolveDashboardEntryRoute,
} from "@/routes/dashboardRouting.js";
import { getDashboardSectionTranslationGroups } from "@/routes/dashboardTranslationGroups.js";

export default function DashboardSectionPage() {
  const navigate = useNavigate();
  const { dashboardEntry = "" } = useParams();
  const { menuItems = [] } = useOutletContext();
  const { i18n } = useTranslation();
  const resolution = React.useMemo(
    () => resolveDashboardEntryRoute(menuItems, dashboardEntry),
    [dashboardEntry, menuItems],
  );
  const section = resolution?.type === "section" ? resolution.section : null;
  const requiredGroups = React.useMemo(
    () => getDashboardSectionTranslationGroups(section?.children),
    [section?.children],
  );
  const [isReady, setIsReady] = React.useState(requiredGroups.length === 0);

  React.useEffect(() => {
    let isMounted = true;

    if (!requiredGroups.length) {
      setIsReady(true);
      return () => {
        isMounted = false;
      };
    }

    setIsReady(false);

    ensureI18nResources(requiredGroups, i18n.resolvedLanguage || i18n.language)
      .catch(console.error)
      .finally(() => {
        if (isMounted) {
          setIsReady(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [i18n.language, i18n.resolvedLanguage, requiredGroups]);

  if (!menuItems.length) {
    return <Contenido />;
  }

  if (resolution?.type === "redirect" && resolution.canonicalPath) {
    return <Navigate to={resolution.canonicalPath} replace />;
  }

  if (resolution?.type !== "section") {
    return <DashboardNotFoundPage />;
  }

  if (section?.children?.length) {
    if (!isReady) {
      return <Contenido />;
    }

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
