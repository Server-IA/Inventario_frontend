/*=============================================================================
Nombre del archivo : SectionHeader.jsx
Descripción        : Componente reutilizable para el encabezado de módulos.
===============================================================================
CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Versión |      Autor           | Descripción del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-05-06 | 0.4.0   | Cesar Medina         | Creación del archivo.       |
| 2026-12-20 | 0.4.0   | Laura Nossa          | Miga de pan de Figma.       |
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Componente reusable de encabezado para módulos de gestión.
 * @module SectionHeader
 */
import React from "react";
import PropTypes from "prop-types";
import { Box, Breadcrumbs, Link, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

/**
 * Encabezado de módulo según el PageHeader del design system.
 *
 * Muestra, de arriba abajo: la miga de pan (opcional), el título centrado y una
 * línea divisoria. Todas las props son opcionales, así que los módulos que solo
 * pasan `title` o `titleKey` siguen funcionando igual.
 *
 * @param {Object} props Propiedades del componente.
 * @param {string} [props.title] Título literal cuando no se usa `titleKey`.
 * @param {string} [props.titleKey] Clave i18n del título.
 * @param {Array<{label?: string, labelKey?: string, to?: string, onClick?: Function}>} [props.breadcrumbs]
 *   Niveles de la miga. El último es la página actual y no es enlace.
 * @param {React.ReactNode} [props.icon] Icono decorativo opcional junto al título.
 * @param {React.ReactNode} [props.rightNode] Acciones auxiliares alineadas a la derecha.
 * @param {Object} [props.titleOptions] Parámetros de interpolación para `titleKey`.
 * @returns {JSX.Element}
 */
export default function SectionHeader({
  title,
  titleKey,
  breadcrumbs,
  icon,
  rightNode,
  titleOptions,
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const tokens = theme.tokens;

  const resolvedTitle = titleKey ? t(titleKey, titleOptions) : title;

  const mutedColor = tokens?.textMuted ?? theme.palette.text.secondary;

  return (
    <Stack spacing={0.75} alignItems="center" sx={{ mb: 2.5, width: "100%" }}>
      {breadcrumbs?.length > 0 && (
        <Box sx={{ width: "100%", pb: 0.5 }}>
          <Breadcrumbs
            aria-label={t("common.labels.breadcrumbs")}
            separator={<NavigateNextIcon sx={{ fontSize: 16, color: mutedColor }} />}
            sx={{ "& .MuiBreadcrumbs-separator": { mx: 0.5 } }}
          >
            {breadcrumbs.map((item, index) => {
              const label = item.labelKey ? t(item.labelKey) : item.label;
              const isLast = index === breadcrumbs.length - 1;
              if (isLast) {
                return (
                  <Typography key={label} variant="subtitle2" color="text.primary" aria-current="page">
                    {label}
                  </Typography>
                );
              }
              const linkProps = item.to ? { component: RouterLink, to: item.to } : { component: "button", type: "button" };
              if (!item.to && !item.onClick) {
                return (
                  <Typography key={label} variant="body2" sx={{ color: mutedColor }}>
                    {label}
                  </Typography>
                );
              }
              return (
                <Link
                  key={label}
                  {...linkProps}
                  onClick={item.onClick}
                  variant="body2"
                  underline="hover"
                  sx={{ color: mutedColor, cursor: "pointer", border: 0, background: "none", p: 0, font: "inherit" }}
                >
                  {label}
                </Link>
              );
            })}
          </Breadcrumbs>
        </Box>
      )}

      <Box sx={{ position: "relative", width: "100%", minHeight: { md: 38 } }}>
        <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center" flexWrap="wrap" useFlexGap>
          {icon && <Box sx={{ color: "text.primary", display: "grid", placeItems: "center" }}>{icon}</Box>}
          <Typography variant="h1" component="h1" color="text.primary" textAlign="center">
            {resolvedTitle}
          </Typography>
        </Stack>

        {rightNode && (
          <Box
            sx={{
              display: "flex",
              justifyContent: { xs: "center", md: "flex-end" },
              mt: { xs: 1.5, md: 0 },
              position: { md: "absolute" },
              right: { md: 0 },
              top: { md: "50%" },
              transform: { md: "translateY(-50%)" },
            }}
          >
            {rightNode}
          </Box>
        )}
      </Box>


      <Box sx={{ width: "100%", height: "1px", bgcolor: tokens?.borderSubtle ?? "divider", mt: 0.75 }} />
    </Stack>
  );
}

SectionHeader.propTypes = {
  title: PropTypes.string,
  titleKey: PropTypes.string,
  breadcrumbs: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      labelKey: PropTypes.string,
      to: PropTypes.string,
      onClick: PropTypes.func,
    }),
  ),
  icon: PropTypes.node,
  rightNode: PropTypes.node,
  titleOptions: PropTypes.object,
};
