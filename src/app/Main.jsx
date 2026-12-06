/*=============================================================================
 Nombre del archivo : Main.jsx
 Descripcion        : Bootstrap principal de React dentro de la capa app.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se reubica el arranque principal en src/app.  |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * @module app/Main
 * @description Renderiza la aplicacion dentro de Router y ThemeToggleProvider.
 */
import React from "react";
import App from "../App";
import { ThemeToggleProvider } from "../theme/ThemeToggleProvider.jsx";
import { BrowserRouter as Router } from "react-router-dom";

const Main = () => (
  <React.StrictMode>
    <ThemeToggleProvider>
      <Router basename="/inventario">
        <App />
      </Router>
    </ThemeToggleProvider>
  </React.StrictMode>
);

export default Main;
