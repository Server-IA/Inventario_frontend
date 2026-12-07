/*=============================================================================
 Nombre del archivo : DashboardSectionContent.jsx
 Descripcion        : Renderiza una sección agrupada del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Extrae la vista de tarjetas |
 |            |         |                      | de secciones del dashboard. |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";

import { getDashboardIconComponent } from "@/routes/dashboardIconRegistry.js";
import { defaultDashboardCardImage, moduleImages } from "@/components/dashboard/dashboardAssets.js";
import { shouldHideLegacyRoleModule } from "@/routes/dashboardMenu.js";

export default function DashboardSectionContent({
  children = [],
  parentMenuId,
  onOpenModule,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const tileBorder = alpha(
    isDark ? "#FFFFFF" : theme.palette.primary.main,
    isDark ? 0.12 : 0.28,
  );
  const tileOverlayFrom = alpha("#000", isDark ? 0.05 : 0);
  const tileOverlayTo = alpha("#000", isDark ? 0.65 : 0.55);
  const tileTitleColor = isDark ? alpha("#fff", 0.95) : theme.palette.common.white;
  const tileTitleShadow = isDark
    ? "0 1px 2px rgba(0,0,0,.85)"
    : "0 1px 2px rgba(0,0,0,.45)";
  const tileIconBg = isDark
    ? alpha(theme.palette.primary.light, 0.22)
    : alpha("#fff", 0.75);
  const tileIconFg = isDark ? "#fff" : theme.palette.primary.dark;

  const uniqueChildren = children.filter(
    (item, index, self) => index === self.findIndex((target) => target.id === item.id),
  );
  const visibleChildren = uniqueChildren.filter(
    (item) => !shouldHideLegacyRoleModule(item.id),
  );

  return (
    <Box
      sx={{
        bgcolor: (currentTheme) =>
          currentTheme.palette.mode === "dark" ? "transparent" : "#e7f6f7",
        borderRadius: 3,
        p: { xs: 2, md: 3 },
      }}
    >
      <Grid container spacing={2.5}>
        {visibleChildren.map(({ id, text, icon }) => {
          const IconComponent = getDashboardIconComponent(icon);

          return (
            <Grid item xs={12} sm={6} md={4} lg={3} key={id}>
              <Box
                onClick={() => onOpenModule?.(id, parentMenuId)}
                sx={{
                  position: "relative",
                  height: 190,
                  borderRadius: 3,
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "transform .2s ease",
                  "&:hover": { transform: "translateY(-2px)" },
                  "&:before": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    borderRadius: 3,
                    border: `2px solid ${tileBorder}`,
                    pointerEvents: "none",
                  },
                }}
              >
                <Box
                  component="img"
                  src={moduleImages[id] || defaultDashboardCardImage}
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />

                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background: `linear-gradient(180deg, ${tileOverlayFrom} 45%, ${tileOverlayTo} 100%)`,
                  }}
                />

                <Box
                  sx={{
                    position: "absolute",
                    left: 12,
                    right: 12,
                    bottom: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      bgcolor: tileIconBg,
                      color: tileIconFg,
                    }}
                  >
                    <IconComponent />
                  </Box>

                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 800,
                      color: tileTitleColor,
                      textShadow: tileTitleShadow,
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {t(text)}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
