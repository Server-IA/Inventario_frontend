/*=============================================================================
 Nombre del archivo : TipoBloqueGrid.jsx
 Descripcion        : Grilla del modulo de tipo de bloque.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra y renombra la grilla de tipo de      |
 |            |         |                      | bloque.                                       |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Usa AppDataGrid y estados vacíos de Figma.    |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Grilla de tipos de bloque.
 * @module TipoBloqueGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import AddIcon from "@mui/icons-material/Add";
import { useTranslation } from "react-i18next";
import AppDataGrid from "@/components/common/AppDataGrid";

/**
 * Lista de tipos de bloque con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.rows Filas ya filtradas.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {Object|null} props.selectedRow Fila seleccionada.
 * @param {function} props.setSelectedRow Cambia la fila seleccionada.
 * @param {number} props.totalRows Cantidad de tipos sin filtrar.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {string} props.search Texto del buscador.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de creación.
 * @param {function} props.onClearSearch Limpia el buscador y el filtro.
 * @returns {JSX.Element}
 */
export default function TipoBloqueGrid({
  rows,
  loading,
  selectedRow,
  setSelectedRow,
  totalRows,
  loadError,
  search,
  onRetry,
  onAdd,
  onClearSearch,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));

  const columns = useMemo(
    () => [
      {
        field: "nombre",
        headerKey: "tipoBloque.columns.name",
        type: "title",
        icon: <SellOutlinedIcon />,
        flex: 1,
        minWidth: 200,
      },
      {
        field: "descripcion",
        headerKey: "tipoBloque.columns.description",
        width: 240,
        sortable: false,
        renderCell: (params) => (
          <Typography
            sx={{
              fontSize: 13,
              lineHeight: "20px",
              whiteSpace: "normal",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {params.value}
          </Typography>
        ),
      },
      {
        field: "bloquesCount",
        headerKey: "tipoBloque.columns.bloques",
        width: 180,
        valueFormatter: (params) =>
          params.value == null ? "—" : t("tipoBloque.columns.bloquesCount", { count: params.value }),
      },
      { field: "estadoId", headerKey: "tipoBloque.columns.status", type: "status", width: 120 },
    ],
    [t]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("tipoBloque.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (totalRows === 0) {
      return {
        text: t("tipoBloque.empty.noData"),
        action: (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
            {t("tipoBloque.actions.add")}
          </Button>
        ),
      };
    }
    return {
      text: search.trim()
        ? t("tipoBloque.empty.noResults", { term: search.trim() })
        : t("tipoBloque.empty.noResultsStatus"),
      action: <Button variant="outlined" onClick={onClearSearch}>{t("tipoBloque.empty.clearSearch")}</Button>,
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
      rows={rows}
      columns={columns}
      loading={loading}
      selectedRow={selectedRow}
      setSelectedRow={setSelectedRow}
      pageSizeOptions={[10, 20, 50]}
      rowsLabel={t("tipoBloque.pagination.rowsLabel")}
      columnVisibilityModel={{ descripcion: !isXs, bloquesCount: !isXs }}
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

TipoBloqueGrid.propTypes = {
  rows: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func.isRequired,
  totalRows: PropTypes.number.isRequired,
  loadError: PropTypes.bool.isRequired,
  search: PropTypes.string.isRequired,
  onRetry: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onClearSearch: PropTypes.func.isRequired,
};
