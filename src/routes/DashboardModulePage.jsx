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
=============================================================================*/
import React from "react";
import { useParams } from "react-router-dom";

import Contenido from "@/components/dashboard/Contenido.jsx";
import moduleRegistry from "@/routes/moduleRegistry.js";
import { toMenuKey } from "@/routes/dashboardRouting.js";

export default function DashboardModulePage() {
  const { moduleKey = "" } = useParams();
  const normalizedModuleKey = toMenuKey(moduleKey);
  const ModuleComponent = moduleRegistry[normalizedModuleKey];

  if (!ModuleComponent) {
    return <Contenido />;
  }

  return <ModuleComponent />;
}
