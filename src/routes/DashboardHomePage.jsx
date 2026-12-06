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

import Contenido from "@/components/dashboard/Contenido.jsx";

export default function DashboardHomePage() {
  return <Contenido />;
}
