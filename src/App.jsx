/*=============================================================================
 Nombre del archivo : App.jsx
 Descripcion        : Shim de compatibilidad hacia el bootstrap central.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Reemplaza el router manual  |
 |            |         |                      | legado por el bootstrap     |
 |            |         |                      | central de Fase 04.         |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";

import Main from "@/app/Main.jsx";

export default function App() {
  return <Main />;
}
