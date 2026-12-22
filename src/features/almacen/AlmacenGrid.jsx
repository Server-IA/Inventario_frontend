/*=============================================================================
 Nombre del archivo : AlmacenGrid.jsx
 Descripcion        : Grilla del modulo de almacenes.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Creación del archivo.                         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Grilla de almacenes.
 * @module AlmacenGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import AppDataGrid from "@/components/common/AppDataGrid";
import { DEFAULT_COLUMN_VISIBILITY } from "./almacenColumns";

/**
 * Lista de almacenes con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.almacenes Almacenes ya filtrados, con nombre de espacio, bloque y sede.
 * @param {Object|null} props.selectedRow Almacén seleccionado.
 * @param {function} props.setSelectedRow Cambia el almacén seleccionado.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {number} props.totalRows Cantidad de almacenes sin filtrar.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {boolean} props.hasActiveFilters Indica si hay filtros aplicados.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de creación.
 * @param {function} props.onClearFilters Limpia los filtros.
 * @param {Object} [props.columnVisibilityModel] Columnas visibles elegidas en el menú Columnas.
 * @returns {JSX.Element}
 */
export default function AlmacenGrid({
  almacenes = [],
  selectedRow = null,
  setSelectedRow,
  loading = false,
  totalRows = 0,
  loadError = false,
  hasActiveFilters = false,
  onRetry,
  onAdd,
  onClearFilters,
  columnVisibilityModel = DEFAULT_COLUMN_VISIBILITY,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));

  const columns = useMemo(
    () => [
      {
        field: "nombre",
        headerKey: "almacen.columns.almacen",
        type: "title",
        icon: <WarehouseOutlinedIcon />,
        secondaryField: "descripcion",
        wrapSecondary: true,
        flex: 1,
        minWidth: 240,
      },
      {
        field: "espacioNombre",
        headerKey: "almacen.columns.space",
        width: 220,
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
      {
        field: "direccion",
        headerKey: "almacen.columns.address",
        width: 200,
        renderCell: (params) => (
          <Typography sx={{ fontSize: 13, lineHeight: "20px", whiteSpace: "normal" }}>{params.value || "—"}</Typography>
        ),
      },
      { field: "coordenadas", headerKey: "almacen.columns.coordinates", width: 180 },
      { field: "id", headerKey: "almacen.columns.id", width: 80 },
      { field: "estadoId", headerKey: "almacen.columns.status", type: "status", width: 120 },
    ],
    [tk]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("almacen.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (totalRows === 0) {
      return {
        text: t("almacen.empty.noData"),
        action: (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
            {t("almacen.actions.add")}
          </Button>
        ),
      };
    }
    return {
      text: hasActiveFilters ? t("almacen.empty.noResults") : t("almacen.empty.noData"),
      action: <Button variant="outlined" onClick={onClearFilters}>{t("almacen.empty.clearFilters")}</Button>,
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
      rows={almacenes}
      columns={columns}
      selectedRow={selectedRow}
      setSelectedRow={setSelectedRow}
      loading={loading}
      pageSizeOptions={[10, 20, 50]}
      autoRowHeight
      rowsLabel={t("almacen.pagination.rowsLabel")}
      columnVisibilityModel={
        isXs ? { ...columnVisibilityModel, espacioNombre: false, direccion: false } : columnVisibilityModel
      }
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

AlmacenGrid.propTypes = {
  almacenes: PropTypes.array,
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  totalRows: PropTypes.number,
  loadError: PropTypes.bool,
  hasActiveFilters: PropTypes.bool,
  onRetry: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired,
  columnVisibilityModel: PropTypes.object,
};
