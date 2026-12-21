/*=============================================================================
 Nombre del archivo : SegmentedControl.jsx
 Descripcion        : Filtro segmentado de opción única.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Filtro segmentado reusable.
 * @module SegmentedControl
 */
import React from "react";
import PropTypes from "prop-types";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useTheme } from "@mui/material/styles";

/**
 * Filtro segmentado según el SegmentedControl de Figma. Siempre queda una opción elegida.
 * @param {Object} props Propiedades del componente.
 * @param {string} props.value Opción activa.
 * @param {function} props.onChange Recibe el valor de la opción elegida.
 * @param {Array<{value: string, label: string}>} props.options Opciones, ya traducidas.
 * @param {string} props.ariaLabel Nombre del grupo para lectores de pantalla.
 * @returns {JSX.Element}
 */
export default function SegmentedControl({ value, onChange, options, ariaLabel }) {
  const theme = useTheme();
  const tk = theme.tokens;

  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(event, next) => {
        if (next !== null) onChange(next);
      }}
      aria-label={ariaLabel}
      sx={{
        p: 0.5,
        gap: 0.5,
        bgcolor: tk.bgSurfaceSubtle,
        borderRadius: `${tk.radius.lg}px`,
        alignSelf: "flex-start",
        "& .MuiToggleButtonGroup-grouped": {
          height: 28,
          px: 1.5,
          border: 0,
          borderRadius: `${tk.radius.md}px !important`,
          textTransform: "none",
          fontSize: 13,
          fontWeight: 500,
          lineHeight: "18px",
          color: tk.textSecondary,
        },
        "& .MuiToggleButtonGroup-grouped.Mui-selected, & .MuiToggleButtonGroup-grouped.Mui-selected:hover": {
          bgcolor: tk.bgSurface,
          color: tk.textPrimary,
          boxShadow: tk.shadows.xs,
        },
      }}
    >
      {options.map((option) => (
        <ToggleButton key={option.value} value={option.value}>
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

SegmentedControl.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired })
  ).isRequired,
  ariaLabel: PropTypes.string,
};
