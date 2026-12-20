/*=============================================================================
Nombre del archivo : StatusBadge.jsx
Descripción        : Etiqueta de estado con punto para tablas y fichas.
===============================================================================
CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Versión |      Autor           | Descripción del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Etiqueta de estado reusable.
 * @module StatusBadge
 */
import React from "react";
import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

const TONES = ["success", "warning", "error", "info", "neutral"];

/**
 * Resuelve los colores de fondo, texto y punto según el tono.
 * @param {Object} tokens Tokens del tema activo.
 * @param {string} tone Tono solicitado.
 * @returns {{bg: string, text: string, dot: string}}
 */
const resolveToneColors = (tokens, tone) => {
  switch (tone) {
    case "success":
      return { bg: tokens.statusSuccessBg, text: tokens.statusSuccessText, dot: tokens.statusSuccessSolid };
    case "warning":
      return { bg: tokens.statusWarningBg, text: tokens.statusWarningText, dot: tokens.statusWarningSolid };
    case "error":
      return { bg: tokens.statusErrorBg, text: tokens.statusErrorText, dot: tokens.statusErrorSolid };
    case "info":
      return { bg: tokens.statusInfoBg, text: tokens.statusInfoText, dot: tokens.statusInfoSolid };
    default:
      return { bg: tokens.bgSurfaceSubtle, text: tokens.textSecondary, dot: tokens.textMuted };
  }
};

/**
 * Etiqueta de estado con punto, según el StatusBadge de Figma.
 * @param {Object} props Propiedades del componente.
 * @param {string} props.label Texto visible.
 * @param {"success"|"warning"|"error"|"info"|"neutral"} [props.tone="neutral"] Tono de color.
 * @param {boolean} [props.dot=true] Muestra el punto antes del texto.
 * @returns {JSX.Element}
 */
export default function StatusBadge({ label, tone = "neutral", dot = true }) {
  const theme = useTheme();
  const colors = resolveToneColors(theme.tokens, tone);

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        height: 22,
        px: 1,
        borderRadius: `${theme.tokens.radius.full}px`,
        bgcolor: colors.bg,
        whiteSpace: "nowrap",
      }}
    >
      {dot && (
        <Box
          component="span"
          aria-hidden="true"
          sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: colors.dot, flexShrink: 0 }}
        />
      )}
      <Typography component="span" sx={{ fontSize: 12, lineHeight: "16px", color: colors.text }}>
        {label}
      </Typography>
    </Box>
  );
}

StatusBadge.propTypes = {
  label: PropTypes.node.isRequired,
  tone: PropTypes.oneOf(TONES),
  dot: PropTypes.bool,
};
