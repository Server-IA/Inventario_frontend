/*=============================================================================
 Nombre del archivo : SeccionGrid.jsx
 Descripcion        : Grilla del modulo de secciones.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Se migra y renombra la grilla de seccion.     |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño con AppDataGrid y el design system.  |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Grilla de secciones.
 * @module SeccionGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import AppDataGrid from "@/components/common/AppDataGrid";

/**
 * Lista de secciones con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.secciones Secciones ya filtradas, con nombre de espacio, bloque y sede.
 * @param {Object|null} props.selectedRow Sección seleccionada.
 * @param {function} props.setSelectedRow Cambia la sección seleccionada.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {number} props.totalRows Cantidad de secciones sin filtrar.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {boolean} props.hasActiveFilters Indica si hay filtros aplicados.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de creación.
 * @param {function} props.onClearFilters Limpia los filtros.
 * @returns {JSX.Element}
 */
export default function SeccionGrid({
  secciones = [],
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
        headerKey: "seccion.columns.seccion",
        type: "title",
        icon: <GridViewOutlinedIcon />,
        secondaryField: "descripcion",
        wrapSecondary: true,
        flex: 1,
        minWidth: 240,
      },
      {
        field: "espacioNombre",
        headerKey: "seccion.columns.space",
        width: 260,
        renderCell: (params) => (
          <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
            <Typography sx={{ fontSize: 13, lineHeight: "18px", color: tk.textPrimary }}>{params.value}</Typography>
            {params.row.espacioDetalle ? (
              <Typography sx={{ fontSize: 12, lineHeight: "16px", color: tk.textSecondary }}>
                {params.row.espacioDetalle}
              </Typography>
            ) : null}
          </Box>
        ),
      },
      { field: "estadoId", headerKey: "seccion.columns.status", type: "status", width: 120 },
    ],
    [tk]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("seccion.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (totalRows === 0) {
      return {
        text: t("seccion.empty.noData"),
        action: (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
            {t("seccion.actions.add")}
          </Button>
        ),
      };
    }
    return {
      text: hasActiveFilters ? t("seccion.empty.noResults") : t("seccion.empty.noData"),
      action: <Button variant="outlined" onClick={onClearFilters}>{t("seccion.empty.clearFilters")}</Button>,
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
      rows={secciones}
      columns={columns}
      selectedRow={selectedRow}
      setSelectedRow={setSelectedRow}
      loading={loading}
      pageSizeOptions={[10, 20, 50]}
      autoRowHeight
      rowsLabel={t("seccion.pagination.rowsLabel")}
      columnVisibilityModel={{ espacioNombre: !isXs }}
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

SeccionGrid.propTypes = {
  secciones: PropTypes.array,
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
