/*=============================================================================
 Nombre del archivo : OnboardingLayout.jsx
 Descripcion        : Layout para flujos autenticados de onboarding.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea el layout de           |
 |            |         |                      | onboarding para la Fase 04. |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { useState } from "react";
import { Box } from "@mui/material";

import AppBarComponent from "@/components/dashboard/AppBarComponent.jsx";
import Copyright from "@/components/dashboard/Copyright.jsx";

const APPBAR_GREEN = "#0F2327";
const APPBAR_HEIGHT = 72;

export default function OnboardingLayout({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: "100%",
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          bgcolor: "transparent",
        }}
      >
        <AppBarComponent
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
        />

        <Box
          sx={{
            minHeight: `${APPBAR_HEIGHT}px`,
            bgcolor: APPBAR_GREEN,
            boxShadow: "none",
            border: 0,
          }}
        />

        <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {children}
          <Box sx={{ py: 2 }}>
            <Copyright />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
