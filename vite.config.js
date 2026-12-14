/*=============================================================================
 Nombre del archivo : vite.config.js
 Descripcion        : Configuracion principal de Vite y alias de resolucion del frontend.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se agrega alias @ para soportar la nueva estructura base. |
 | 2026-12-12 | 0.4.0   | Laura Nossa          | Se excluye .agents/** de las pruebas de Vitest. |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(() => ({
  plugins: [react()],
  base: "/inventario",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.js"],
    exclude: ["tests/e2e/**", "node_modules/**", ".agents/**"],
  },
}));