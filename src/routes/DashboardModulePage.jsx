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
=============================================================================*/
import React from "react";

import Contenido from "@/components/dashboard/Contenido.jsx";
import moduleRegistry from "@/routes/moduleRegistry.js";

export default function DashboardModulePage({ moduleKey }) {
  const ModuleComponent = moduleRegistry[moduleKey];

  if (!ModuleComponent) {
    return <Contenido />;
  }

  return <ModuleComponent />;
}
