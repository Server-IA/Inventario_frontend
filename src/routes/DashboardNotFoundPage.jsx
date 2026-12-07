/*=============================================================================
 Nombre del archivo : DashboardNotFoundPage.jsx
 Descripcion        : Respuesta coherente para rutas inválidas del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea respuesta de ruta      |
 |            |         |                      | no encontrada del dashboard.|
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import { Box, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useOutletContext } from "react-router-dom";

import Contenido from "@/components/dashboard/Contenido.jsx";
import { resolveDashboardStartPath } from "@/routes/dashboardRouting.js";

export default function DashboardNotFoundPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { menuItems = [] } = useOutletContext();
  const startPath = resolveDashboardStartPath(menuItems);

  if (!menuItems.length) {
    return <Contenido />;
  }

  if (!startPath) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Contenido>
      <Box
        sx={{
          minHeight: { xs: 240, sm: "calc(100vh - 260px)" },
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1.5,
          textAlign: "center",
          px: 2,
        }}
      >
        <Typography variant="h5" fontWeight={700}>
          {t("common.routeNotFoundTitle", { defaultValue: "Ruta no encontrada" })}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t("common.routeNotFoundMessage", {
            defaultValue:
              "La URL no corresponde a una sección o módulo disponible para tu contexto.",
          })}
        </Typography>
        <Button variant="contained" onClick={() => navigate(startPath, { replace: true })}>
          {t("common.routeNotFoundAction", {
            defaultValue: "Ir a una ruta válida del dashboard",
          })}
        </Button>
      </Box>
    </Contenido>
  );
}
