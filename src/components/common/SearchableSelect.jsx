/*=============================================================================
 Nombre del archivo : SearchableSelect.jsx
 Descripcion        : Selector MUI con limitación de altura (~10 opciones) y búsqueda local.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-10-16 | 0.4.0   | Jeisson Sanchez      | [Issue #324] Creación de selector con altura limitada y búsqueda local en frontend. |
| 2026-10-23 | 0.4.0   | Jeisson Sanchez      | Tamaño estándar por defecto (size="medium"), id/label sincronizado para notched outline y corrección de altura visual. |
 | 2026-10-23 | 0.4.0   | Oscar Andrade (QA)   | [Issue #324] Se abre el notch del outline cuando la etiqueta flota y el campo está vacío. |
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Evita hijos inválidos dentro |
 |            |         |                      | del Select y robustece las   |
 |            |         |                      | opciones vacías.             |
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Permite personalizar estilo  |
 |            |         |                      | visual desde formularios que |
 |            |         |                      | reutilizan el componente.    |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { useState, useMemo } from "react";
import PropTypes from "prop-types";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ListSubheader,
  TextField,
  InputAdornment,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";

export default function SearchableSelect({
  label,
  value,
  onChange,
  options = [],
  disabled = false,
  required = false,
  error = false,
  helperText = "",
  placeholder = "Buscar...",
  emptyOptionLabel = "Todos",
  noOptionsText = "Sin resultados",
  size,
  fullWidth = true,
  name,
  maxItemsVisible = 10,
  startAdornment,
  InputLabelProps,
  sx,
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const menuBg = isDark ? "#152422" : theme.palette.background.paper;
  const searchBg = isDark ? "#10211f" : theme.palette.background.paper;
  const borderColor = isDark ? alpha("#E7F6F7", 0.12) : alpha("#173f39", 0.08);
  const [searchTerm, setSearchTerm] = useState("");

  const normalizedOptions = useMemo(
    () =>
      (Array.isArray(options) ? options : []).filter(
        (option) => option && typeof option === "object",
      ),
    [options],
  );

  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return normalizedOptions;
    const term = searchTerm.toLowerCase();
    return normalizedOptions.filter((opt) =>
      String(opt.label ?? opt.name ?? opt.nombre ?? "").toLowerCase().includes(term)
    );
  }, [normalizedOptions, searchTerm]);

  // Altura máxima equivalente a ~10 opciones visibles con scroll interno
  const maxHeight = maxItemsVisible * 36 + 60;

  const inputLabelId = label ? `${name || label.replace(/\s+/g, "-").toLowerCase()}-label` : undefined;

  return (
    <FormControl
      size={size}
      fullWidth={fullWidth}
      disabled={disabled}
      required={required}
      error={error}
      sx={sx}
    >
      {label && (
        <InputLabel id={inputLabelId} {...InputLabelProps}>
          {label}
        </InputLabel>
      )}
      <Select
        id={inputLabelId ? `${inputLabelId}-select` : undefined}
        labelId={inputLabelId}
        name={name}
        value={value ?? ""}
        label={label}
        {...(InputLabelProps?.shrink ? { notched: true } : {})}
        onChange={onChange}
        startAdornment={startAdornment}
        onClose={() => setSearchTerm("")}
        MenuProps={{
          autoFocus: false,
          PaperProps: {
            sx: {
              maxHeight,
              backgroundColor: menuBg,
              border: `1px solid ${borderColor}`,
              boxShadow: isDark
                ? "0 12px 28px rgba(0,0,0,0.34), 0 4px 12px rgba(0,0,0,0.2)"
                : undefined,
              "& .MuiList-root": {
                pt: 0,
              },
              "& .MuiMenuItem-root": {
                color: isDark ? alpha("#E7F6F7", 0.9) : undefined,
              },
            },
          },
        }}
      >
        <ListSubheader
          sx={{
            pt: 1,
            pb: 1,
            px: 1.5,
            bgcolor: searchBg,
            lineHeight: "normal",
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          <TextField
            size="small"
            autoFocus
            fullWidth
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: searchBg,
              },
            }}
          />
        </ListSubheader>

        {emptyOptionLabel !== null &&
          emptyOptionLabel !== undefined &&
          emptyOptionLabel !== "" &&
          !searchTerm && (
          <MenuItem value="">
            <em>{emptyOptionLabel}</em>
          </MenuItem>
        )}

        {filteredOptions.length === 0 ? (
          <MenuItem value="" disabled>
            <Typography variant="body2" color="text.secondary">
              {noOptionsText}
            </Typography>
          </MenuItem>
        ) : (
          filteredOptions.map((opt) => (
            <MenuItem key={opt.value ?? opt.id} value={opt.value ?? opt.id}>
              {opt.label ?? opt.name ?? opt.nombre}
            </MenuItem>
          ))
        )}
      </Select>
      {helperText && (
        <Typography variant="caption" color={error ? "error" : "text.secondary"} sx={{ mt: 0.5, mx: 1.75 }}>
          {helperText}
        </Typography>
      )}
    </FormControl>
  );
}

SearchableSelect.propTypes = {
  label: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  options: PropTypes.array,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  error: PropTypes.bool,
  helperText: PropTypes.node,
  placeholder: PropTypes.string,
  emptyOptionLabel: PropTypes.string,
  noOptionsText: PropTypes.string,
  size: PropTypes.string,
  fullWidth: PropTypes.bool,
  name: PropTypes.string,
  maxItemsVisible: PropTypes.number,
  startAdornment: PropTypes.node,
  InputLabelProps: PropTypes.object,
  sx: PropTypes.object,
};
