/*=============================================================================
 Nombre del archivo : Main.jsx
 Descripcion        : Bootstrap principal de React dentro de la capa app.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se reubica el arranque principal en src/app.  |
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Integra RouterProvider con el router central. |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * @module app/Main
 * @description Renderiza la aplicacion con RouterProvider y ThemeToggleProvider.
 */
import React from "react";
import { ThemeToggleProvider } from "../theme/ThemeToggleProvider.jsx";
import { RouterProvider } from "react-router-dom";

import { appRouter } from "@/routes/appRouter.jsx";

const Main = () => (
  <React.StrictMode>
    <ThemeToggleProvider>
      <RouterProvider router={appRouter} />
    </ThemeToggleProvider>
  </React.StrictMode>
);

export default Main;
