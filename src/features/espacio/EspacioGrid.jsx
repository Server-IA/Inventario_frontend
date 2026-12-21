/*=============================================================================
 Nombre del archivo : EspacioGrid.jsx
 Descripcion        : Grilla del modulo de espacios.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra la grilla de espacio.     |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Columnas y estados vacíos de Figma.           |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Grilla de espacios.
 * @module EspacioGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import DoorFrontOutlinedIcon from "@mui/icons-material/DoorFrontOutlined";
import AppDataGrid from "@/components/common/AppDataGrid";

/**
 * Lista de espacios con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.espacios Espacios ya filtrados, con nombre de bloque, sede y tipo.
 * @param {Object|null} props.selectedRow Espacio seleccionado.
 * @param {function} props.setSelectedRow Cambia el espacio seleccionado.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {number} props.totalRows Cantidad de espacios sin filtrar.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {boolean} props.hasActiveFilters Indica si hay filtros aplicados.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de creación.
 * @param {function} props.onClearFilters Limpia los filtros.
 * @returns {JSX.Element}
 */
export default function EspacioGrid({
  espacios = [],
  selectedRow = null,
  setSelectedRow,
  loading = false,
  totalRows = 0,
  loadError = false,
  hasActiveFilters = false,
  onRetry,
  onAdd,
  onClearFilters,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));

  const columns = useMemo(
    () => [
      {
        field: "nombre",
        headerKey: "espacio.columns.espacio",
        type: "title",
        icon: <DoorFrontOutlinedIcon />,
        secondaryField: "descripcion",
        wrapSecondary: true,
        flex: 1,
        minWidth: 240,
      },
      {
        field: "bloqueNombre",
        headerKey: "espacio.columns.bloque",
        width: 200,
        renderCell: (params) => (
          <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
            <Typography sx={{ fontSize: 13, lineHeight: "18px", color: tk.textPrimary }}>{params.value}</Typography>
            {params.row.sedeNombre ? (
              <Typography sx={{ fontSize: 12, lineHeight: "16px", color: tk.textSecondary }}>
                {params.row.sedeNombre}
              </Typography>
            ) : null}
          </Box>
        ),
      },
      { field: "tipoEspacioNombre", headerKey: "espacio.columns.type", width: 180 },
      { field: "estadoId", headerKey: "espacio.columns.status", type: "status", width: 120 },
    ],
    [tk]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("espacio.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (totalRows === 0) {
      return {
        text: t("espacio.empty.noData"),
        action: (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
            {t("espacio.actions.add")}
          </Button>
        ),
      };
    }
    return {
      text: hasActiveFilters ? t("espacio.empty.noResults") : t("espacio.empty.noData"),
      action: <Button variant="outlined" onClick={onClearFilters}>{t("espacio.empty.clearFilters")}</Button>,
    };
  })();

  const NoRowsOverlay = () => (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        p: 3,
        textAlign: "center",
      }}
    >
      <Typography sx={{ fontSize: 14, color: tk.textSecondary }}>{emptyState.text}</Typography>
      {emptyState.action}
    </Box>
  );

  return (
    <AppDataGrid
      rows={espacios}
      columns={columns}
      selectedRow={selectedRow}
      setSelectedRow={setSelectedRow}
      loading={loading}
      pageSizeOptions={[10, 20, 50]}
      autoRowHeight
      rowsLabel={t("espacio.pagination.rowsLabel")}
      columnVisibilityModel={{ bloqueNombre: !isXs, tipoEspacioNombre: !isXs }}
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

EspacioGrid.propTypes = {
  espacios: PropTypes.array,
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalRows: PropTypes.number,
  loadError: PropTypes.bool,
  hasActiveFilters: PropTypes.bool,
  onRetry: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired,
};
