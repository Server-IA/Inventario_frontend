/*=============================================================================
 Nombre del archivo : DashboardModulePage.jsx
 Descripcion        : Página hija para renderizar módulos del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea la ruta hija para      |
 |            |         |                      | módulos lazy del dashboard. |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Resuelve el módulo desde    |
 |            |         |                      | el parámetro de ruta.       |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Carga traducciones del      |
 |            |         |                      | módulo solo cuando se abre. |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import { Navigate, useOutletContext, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { ensureI18nResources } from "@/i18n.js";
import Contenido from "@/components/dashboard/Contenido.jsx";
import DashboardNotFoundPage from "@/routes/DashboardNotFoundPage.jsx";
import moduleRegistry from "@/routes/moduleRegistry.js";
import { toMenuKey, validateDashboardModuleRoute } from "@/routes/dashboardRouting.js";
import { getDashboardModuleTranslationGroups } from "@/routes/dashboardTranslationGroups.js";

export default function DashboardModulePage() {
  const { dashboardSection = "", moduleKey = "" } = useParams();
  const { menuItems = [] } = useOutletContext();
  const { i18n } = useTranslation();
  const normalizedModuleKey = toMenuKey(moduleKey);
  const routeValidation = React.useMemo(
    () => validateDashboardModuleRoute(menuItems, dashboardSection, normalizedModuleKey),
    [dashboardSection, menuItems, normalizedModuleKey],
  );
  const ModuleComponent = moduleRegistry[normalizedModuleKey];
  const requiredGroups = React.useMemo(
    () => getDashboardModuleTranslationGroups(normalizedModuleKey),
    [normalizedModuleKey],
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

  if (routeValidation?.type === "redirect" && routeValidation.canonicalPath) {
    return <Navigate to={routeValidation.canonicalPath} replace />;
  }

  if (routeValidation?.type !== "valid" || !ModuleComponent) {
    return <DashboardNotFoundPage />;
  }

  if (!isReady) {
    return <Contenido />;
  }

  return <ModuleComponent />;
}
