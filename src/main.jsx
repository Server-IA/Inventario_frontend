/*=============================================================================
 Nombre del archivo : main.jsx
 Descripcion        : Punto de entrada del bundler para montar la aplicacion React.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se delega el bootstrap principal a src/app/Main. |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * @module main
 * @description Monta la aplicacion React usando el bootstrap de `src/app`.
 */
import ReactDOM from "react-dom/client";
import Main from "./app/Main.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(<Main />);
