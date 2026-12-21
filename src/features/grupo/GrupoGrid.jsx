/*=============================================================================
 Nombre del archivo : GrupoGrid.jsx
 Descripcion        : Grilla del modulo de grupos.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra la grilla de grupo.       |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Usa AppDataGrid y estados vacíos de Figma.    |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Grilla de grupos.
 * @module GrupoGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import AddIcon from "@mui/icons-material/Add";
import { useTranslation } from "react-i18next";
import AppDataGrid from "@/components/common/AppDataGrid";
import { EMPRESAS_POR_GRUPO } from "./grupoUtils";

/**
 * Lista de grupos con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.rows Filas ya filtradas.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {Object|null} props.selectedRow Fila seleccionada.
 * @param {function} props.setSelectedRow Cambia la fila seleccionada.
 * @param {number} props.totalRows Cantidad de grupos sin filtrar.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {string} props.search Texto del buscador.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de creación.
 * @param {function} props.onClearSearch Limpia el buscador y el filtro.
 * @returns {JSX.Element}
 */
export default function GrupoGrid({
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
        headerKey: "grupo.columns.name",
        type: "title",
        icon: <AccountTreeOutlinedIcon />,
        flex: 1,
        minWidth: 200,
      },
      {
        field: "descripcion",
        headerKey: "grupo.columns.description",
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
        field: "empresasCount",
        headerKey: "grupo.columns.empresas",
        width: 180,
        valueGetter: (params) => params.row.empresasCount ?? EMPRESAS_POR_GRUPO,
        valueFormatter: (params) => t("grupo.columns.empresasCount", { count: params.value }),
      },
      { field: "estadoId", headerKey: "grupo.columns.status", type: "status", width: 120 },
    ],
    [t]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("grupo.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (totalRows === 0) {
      return {
        text: t("grupo.empty.noData"),
        action: (
          <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
            {t("grupo.actions.add")}
          </Button>
        ),
      };
    }
    return {
      text: search.trim()
        ? t("grupo.empty.noResults", { term: search.trim() })
        : t("grupo.empty.noResultsStatus"),
      action: <Button variant="outlined" onClick={onClearSearch}>{t("grupo.empty.clearSearch")}</Button>,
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
      rowsLabel={t("grupo.pagination.rowsLabel")}
      columnVisibilityModel={{ descripcion: !isXs, empresasCount: !isXs }}
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

GrupoGrid.propTypes = {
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
