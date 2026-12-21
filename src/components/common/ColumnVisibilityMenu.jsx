/*=============================================================================
 Nombre del archivo : ColumnVisibilityMenu.jsx
 Descripcion        : Menu para mostrar u ocultar columnas de una grilla.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Menú de columnas visibles.
 * @module ColumnVisibilityMenu
 */
import React from "react";
import PropTypes from "prop-types";
import { Checkbox, Divider, ListItemText, ListSubheader, Menu, MenuItem } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";
import { useTranslation } from "react-i18next";

/**
 * Menú con casillas para mostrar u ocultar columnas, con opción de restablecer.
 * Las columnas que no aparecen en `columns` siempre se ven.
 * @param {Object} props Propiedades del componente.
 * @param {HTMLElement|null} props.anchorEl Elemento donde se abre el menú (el botón Columnas).
 * @param {function} props.onClose Cierra el menú.
 * @param {Array<{field: string, label: string}>} props.columns Columnas que se pueden ocultar, ya traducidas.
 * @param {Object} props.model Modelo de visibilidad (`field -> boolean`).
 * @param {function} props.onChange Recibe el modelo nuevo.
 * @param {function} props.onReset Vuelve a las columnas por defecto.
 * @returns {JSX.Element}
 */
export default function ColumnVisibilityMenu({ anchorEl, onClose, columns, model, onChange, onReset }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      MenuListProps={{ dense: true, "aria-label": t("common.columns.title") }}
      PaperProps={{ sx: { minWidth: 240, borderRadius: `${tk.radius.md}px`, mt: 0.5 } }}
    >
      <ListSubheader
        sx={{
          fontSize: 12,
          fontWeight: 600,
          lineHeight: "32px",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: tk.textMuted,
          bgcolor: "transparent",
        }}
      >
        {t("common.columns.title")}
      </ListSubheader>
      {columns.map((column) => {
        const checked = model[column.field] !== false;
        return (
          <MenuItem
            key={column.field}
            onClick={() => onChange({ ...model, [column.field]: !checked })}
            role="menuitemcheckbox"
            aria-checked={checked}
          >
            <Checkbox edge="start" size="small" checked={checked} tabIndex={-1} disableRipple sx={{ py: 0 }} />
            <ListItemText primary={column.label} primaryTypographyProps={{ fontSize: 14 }} />
          </MenuItem>
        );
      })}
      <Divider />
      <MenuItem onClick={onReset} sx={{ color: tk.brandPrimary, gap: 1 }}>
        <RestartAltOutlinedIcon sx={{ fontSize: 20 }} />
        <ListItemText primary={t("common.columns.reset")} primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }} />
      </MenuItem>
    </Menu>
  );
}

ColumnVisibilityMenu.propTypes = {
  anchorEl: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({ field: PropTypes.string.isRequired, label: PropTypes.string.isRequired })
  ).isRequired,
  model: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
};
