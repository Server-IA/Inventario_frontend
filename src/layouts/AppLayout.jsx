/*=============================================================================
 Nombre del archivo : AppLayout.jsx
 Descripcion        : Layout protegido transicional para el dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea el layout protegido    |
 |            |         |                      | para la Fase 04.            |
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Renderiza contenido del     |
 |            |         |                      | dashboard mediante rutas    |
 |            |         |                      | hijas con fallback a inicio.|
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { Suspense, useEffect, useState } from "react";
import { Box, CircularProgress, Container, CssBaseline, Toolbar, Typography } from "@mui/material";
import { useOutlet } from "react-router-dom";

import axios from "@/components/axiosConfig.js";
import AppBarComponent from "@/components/dashboard/AppBarComponent.jsx";
import Copyright from "@/components/dashboard/Copyright.jsx";
import Contenido from "@/components/dashboard/Contenido.jsx";
import {
  adaptDashboardMenuData,
  normalizeDashboardTipoAplicacion,
} from "@/routes/dashboardMenu.js";
import Navigator2 from "@/components/dashboard/Navigator2.jsx";
import { useThemeToggle } from "@/theme/ThemeToggleProvider.jsx";
import { useTranslation } from "react-i18next";

const APPBAR_GREEN = "#0F2327";
const APPBAR_HEIGHT = 72;

function ModuleLoadingFallback() {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        minHeight: { xs: 220, sm: "calc(100vh - 260px)" },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
      }}
    >
      <CircularProgress size={32} />
      <Typography variant="body2" color="text.secondary">
        {t("dashboard.loadingModule", { defaultValue: "Cargando modulo..." })}
      </Typography>
    </Box>
  );
}

export default function AppLayout() {
  useTranslation();
  useThemeToggle();

  const [menuItems, setMenuItems] = useState([]);
  const [menuOpen, setMenuOpen] = useState(() => {
    const saved = localStorage.getItem("sidebarOpen");
    return saved ? JSON.parse(saved) : true;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  useEffect(() => {
    const timers = [50, 180, 320].map((ms) =>
      setTimeout(() => window.dispatchEvent(new Event("resize")), ms),
    );

    return () => timers.forEach(clearTimeout);
  }, [menuOpen]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const tipo = normalizeDashboardTipoAplicacion(
      localStorage.getItem("tipoAplicacion") || "web",
    );

    axios
      .get("/v2/menu", { params: { tipoAplicacion: tipo } })
      .then(({ data }) => setMenuItems(adaptDashboardMenuData(data)))
      .catch(console.error);
  }, [isAuthenticated]);
  const renderedModule = useOutlet({ menuItems }) || <Contenido />;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <CssBaseline />

      {isAuthenticated && (
        <Navigator2
          menuItems={menuItems}
          setMenuOpen={setMenuOpen}
          isAuthenticated={isAuthenticated}
        />
      )}

      <Box
        id="app-main"
        component="main"
        sx={{
          flexGrow: 1,
          width: {
            xs: "100%",
            sm: menuOpen ? "calc(100% - 220px)" : "calc(100% - 70px)",
            md: menuOpen ? "calc(100% - 250px)" : "calc(100% - 70px)",
          },
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          ml: {
            xs: 0,
            sm: menuOpen ? "220px" : "70px",
            md: menuOpen ? "250px" : "70px",
          },
          transition:
            "margin-left 0.42s cubic-bezier(0.22, 1, 0.36, 1), width 0.42s cubic-bezier(0.22, 1, 0.36, 1)",
          bgcolor: "transparent",
        }}
      >
        <AppBarComponent
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
        />

        <Toolbar
          disableGutters
          sx={{
            minHeight: `${APPBAR_HEIGHT}px`,
            bgcolor: APPBAR_GREEN,
            boxShadow: "none",
            border: 0,
          }}
        />

        <Container
          maxWidth={false}
          disableGutters
          sx={{
            flex: 1,
            width: "100%",
            maxWidth: "100% !important",
            pt: { xs: 2, sm: 2.25, md: 1.5 },
            pb: { xs: 9.5, sm: 3, md: 2 },
            px: { xs: 1, sm: 2, md: 3 },
            display: "flex",
            flexDirection: "column",
            bgcolor: "transparent",
          }}
        >
          <Box
            sx={{
              flex: { xs: "0 0 auto", sm: 1 },
              width: "100%",
              minWidth: 0,
              minHeight: {
                xs: "auto",
                sm: "calc(100vh - 185px)",
                md: "calc(100vh - 170px)",
              },
              overflow: { xs: "visible", sm: "auto" },
              bgcolor: "transparent",
            }}
          >
            <Suspense fallback={<ModuleLoadingFallback />}>
              {renderedModule}
            </Suspense>
          </Box>
          <Box
            sx={{ pt: { xs: 1.5, sm: 2.25, md: 2 }, pb: { xs: 1.25, sm: 0 } }}
          >
            <Copyright />
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
