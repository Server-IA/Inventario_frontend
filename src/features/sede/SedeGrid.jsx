/*=============================================================================
 Nombre del archivo : SedeGrid.jsx
 Descripcion        : Grilla estandar para la gestion de sedes.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra la      |
 |            |         |                      | grilla de sede.             |
 | 2026-09-21 | 0.4.0   | Cesar Medina         | Migra la grilla a           |
 |            |         |                      | AppDataGrid con i18n.       |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Se quita el radio propio.   |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Columnas y estados vacíos   |
 |            |         |                      | de Figma; área en m² y      |
 |            |         |                      | descripción completa.       |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Columnas opcionales.        |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Grilla de sedes.
 * @module SedeGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import AppDataGrid from "@/components/common/AppDataGrid";

export const HIDEABLE_COLUMNS = [
  { field: "tipoSedeNombre", headerKey: "sede.columns.type" },
  { field: "ubicacion", headerKey: "sede.columns.location" },
  { field: "area", headerKey: "sede.columns.area" },
  { field: "paisNombre", headerKey: "sede.columns.country" },
  { field: "departamentoNombre", headerKey: "sede.columns.department" },
  { field: "municipioNombre", headerKey: "sede.columns.municipality" },
  { field: "comuna", headerKey: "sede.columns.commune" },
  { field: "coordenadas", headerKey: "sede.columns.coordinates" },
  { field: "id", headerKey: "sede.columns.id" },
];

export const DEFAULT_COLUMN_VISIBILITY = {
  tipoSedeNombre: true,
  ubicacion: true,
  area: true,
  paisNombre: false,
  departamentoNombre: false,
  municipioNombre: false,
  comuna: false,
  coordenadas: false,
  id: false,
};

/**
 * Lista de sedes con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.sedes Sedes ya filtradas.
 * @param {Object|null} props.selectedRow Sede seleccionada.
 * @param {function} props.setSelectedRow Cambia la sede seleccionada.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {number} props.totalRows Cantidad de sedes sin filtrar.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {boolean} props.hasActiveFilters Indica si hay filtros aplicados.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de creación.
 * @param {function} props.onClearFilters Limpia los filtros.
 * @param {Object} [props.columnVisibilityModel] Columnas visibles elegidas en el menú Columnas.
 * @returns {JSX.Element}
 */
export default function SedeGrid({
  sedes = [],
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
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));

  const columns = useMemo(
    () => [
      {
        field: "nombre",
        headerKey: "sede.columns.sede",
        type: "title",
        icon: <PlaceOutlinedIcon />,
        secondaryField: "descripcion",
        wrapSecondary: true,
        flex: 1,
        minWidth: 240,
      },
      { field: "tipoSedeNombre", headerKey: "sede.columns.type", width: 190 },
      { field: "ubicacion", headerKey: "sede.columns.location", width: 190 },
      {
        field: "area",
        headerKey: "sede.columns.area",
        width: 120,
        valueFormatter: (params) =>
          params.value == null || params.value === ""
            ? "—"
            : t("sede.columns.areaValue", {
                value: new Intl.NumberFormat(i18n.language).format(Number(params.value)),
              }),
      },
      { field: "paisNombre", headerKey: "sede.columns.country", width: 150 },
      { field: "departamentoNombre", headerKey: "sede.columns.department", width: 160 },
      { field: "municipioNombre", headerKey: "sede.columns.municipality", width: 160 },
      { field: "comuna", headerKey: "sede.columns.commune", width: 110 },
      { field: "coordenadas", headerKey: "sede.columns.coordinates", width: 180 },
      { field: "id", headerKey: "sede.columns.id", width: 80 },
      { field: "estadoId", headerKey: "sede.columns.status", type: "status", width: 120 },
    ],
    [t, i18n.language]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("sede.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (totalRows === 0) {
      return {
        text: t("sede.empty.noData"),
        action: (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
            {t("sede.actions.add")}
          </Button>
        ),
      };
    }
    return {
      text: hasActiveFilters ? t("sede.empty.noResults") : t("sede.empty.noData"),
      action: <Button variant="outlined" onClick={onClearFilters}>{t("sede.empty.clearFilters")}</Button>,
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
      <Typography sx={{ fontSize: 14, color: theme.tokens.textSecondary }}>{emptyState.text}</Typography>
      {emptyState.action}
    </Box>
  );

  return (
    <AppDataGrid
      rows={sedes}
      columns={columns}
      selectedRow={selectedRow}
      setSelectedRow={setSelectedRow}
      loading={loading}
      pageSizeOptions={[10, 20, 50]}
      autoRowHeight
      rowsLabel={t("sede.pagination.rowsLabel")}
      columnVisibilityModel={
        isXs ? { ...columnVisibilityModel, tipoSedeNombre: false, ubicacion: false, area: false } : columnVisibilityModel
      }
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

SedeGrid.propTypes = {
  sedes: PropTypes.array,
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
