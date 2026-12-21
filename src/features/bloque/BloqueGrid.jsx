/*=============================================================================
 Nombre del archivo : BloqueGrid.jsx
 Descripcion        : Grilla del modulo de bloques.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra la grilla de bloque.      |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Columnas y estados vacíos de Figma.           |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Grilla de bloques.
 * @module BloqueGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import AppDataGrid from "@/components/common/AppDataGrid";
import { DEFAULT_COLUMN_VISIBILITY } from "./bloqueColumns";

/**
 * Lista de bloques con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.bloques Bloques ya filtrados, con nombre de sede y de tipo.
 * @param {Object|null} props.selectedRow Bloque seleccionado.
 * @param {function} props.setSelectedRow Cambia el bloque seleccionado.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {number} props.totalRows Cantidad de bloques sin filtrar.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {boolean} props.hasActiveFilters Indica si hay filtros aplicados.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de creación.
 * @param {function} props.onClearFilters Limpia los filtros.
 * @param {Object} [props.columnVisibilityModel] Columnas visibles elegidas en el menú Columnas.
 * @returns {JSX.Element}
 */
export default function BloqueGrid({
  bloques = [],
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
        headerKey: "bloque.columns.bloque",
        type: "title",
        icon: <ApartmentOutlinedIcon />,
        secondaryField: "descripcion",
        wrapSecondary: true,
        flex: 1,
        minWidth: 220,
      },
      {
        field: "sedeNombre",
        headerKey: "bloque.columns.sede",
        width: 200,
        renderCell: (params) => (
          <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
            <Typography sx={{ fontSize: 13, lineHeight: "18px", color: tk.textPrimary }}>{params.value}</Typography>
            {params.row.sedeUbicacion ? (
              <Typography sx={{ fontSize: 12, lineHeight: "16px", color: tk.textSecondary }}>
                {params.row.sedeUbicacion}
              </Typography>
            ) : null}
          </Box>
        ),
      },
      { field: "tipoBloqueNombre", headerKey: "bloque.columns.type", width: 160 },
      {
        field: "direccion",
        headerKey: "bloque.columns.address",
        width: 180,
        renderCell: (params) => (
          <Typography sx={{ fontSize: 13, lineHeight: "20px", whiteSpace: "normal" }}>{params.value || "—"}</Typography>
        ),
      },
      { field: "numeroPisos", headerKey: "bloque.columns.floors", width: 90 },
      { field: "coordenadas", headerKey: "bloque.columns.coordinates", width: 180 },
      { field: "id", headerKey: "bloque.columns.id", width: 80 },
      { field: "estadoId", headerKey: "bloque.columns.status", type: "status", width: 120 },
    ],
    [tk]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("bloque.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (totalRows === 0) {
      return {
        text: t("bloque.empty.noData"),
        action: (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
            {t("bloque.actions.add")}
          </Button>
        ),
      };
    }
    return {
      text: hasActiveFilters ? t("bloque.empty.noResults") : t("bloque.empty.noData"),
      action: <Button variant="outlined" onClick={onClearFilters}>{t("bloque.empty.clearFilters")}</Button>,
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
      rows={bloques}
      columns={columns}
      selectedRow={selectedRow}
      setSelectedRow={setSelectedRow}
      loading={loading}
      pageSizeOptions={[10, 20, 50]}
      autoRowHeight
      rowsLabel={t("bloque.pagination.rowsLabel")}
      columnVisibilityModel={
        isXs
          ? { ...columnVisibilityModel, sedeNombre: false, tipoBloqueNombre: false, direccion: false, numeroPisos: false }
          : columnVisibilityModel
      }
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

BloqueGrid.propTypes = {
  bloques: PropTypes.array,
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
