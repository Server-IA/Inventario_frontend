/*=============================================================================
 Nombre del archivo : EmpresaGrid.jsx
 Descripcion        : Grilla de listado de empresas (HU-043.2).
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-08-16 | 0.5.0   | Jeisson Sanchez      | HU-043.2 Listado empresas                     |
 | 2026-08-16 | 0.5.1   | Jeisson Sanchez      | QA: filtros flat + page 0-based               |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Estado con StatusBadge.                       |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Columnas y estados vacíos del diseño; la      |
 |            |         |                      | carga pasa al módulo principal.               |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Grilla de empresas.
 * @module EmpresaGrid
 */
import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import AppDataGrid from "@/components/common/AppDataGrid";

/**
 * Lista de empresas paginada en el servidor, con sus estados vacíos.
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} props.empresas Empresas de la página actual.
 * @param {number} props.rowCount Total de empresas que cumplen los filtros.
 * @param {Object} props.paginationModel Página y tamaño de página actuales.
 * @param {function} props.setPaginationModel Cambia la página o el tamaño.
 * @param {Object|null} props.selectedRow Empresa seleccionada.
 * @param {function} props.setSelectedRow Cambia la empresa seleccionada.
 * @param {boolean} props.loading Indica carga en curso.
 * @param {boolean} props.loadError Indica que la lista no se pudo cargar.
 * @param {boolean} props.hasActiveFilters Indica si hay filtros aplicados.
 * @param {function} props.onRetry Vuelve a cargar la lista.
 * @param {function} props.onAdd Abre el formulario de registro.
 * @param {function} props.onClearFilters Limpia los filtros.
 * @returns {JSX.Element}
 */
export default function EmpresaGrid({
  empresas = [],
  rowCount = 0,
  paginationModel,
  setPaginationModel,
  selectedRow = null,
  setSelectedRow,
  loading = false,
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
        headerKey: "empresa.columns.empresa",
        type: "title",
        icon: <BusinessOutlinedIcon />,
        secondaryField: "descripcion",
        wrapSecondary: true,
        flex: 1,
        minWidth: 240,
      },
      {
        field: "identificacion",
        headerKey: "empresa.columns.identification",
        width: 190,
        renderCell: (params) => (
          <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
            <Typography sx={{ fontSize: 13, lineHeight: "18px", color: tk.textPrimary }}>{params.value}</Typography>
            {params.row.tipoIdentificacionNombre ? (
              <Typography sx={{ fontSize: 12, lineHeight: "16px", color: tk.textSecondary }}>
                {params.row.tipoIdentificacionNombre}
              </Typography>
            ) : null}
          </Box>
        ),
      },
      {
        field: "correo",
        headerKey: "empresa.columns.email",
        width: 220,
        renderCell: (params) => (
          <Typography sx={{ fontSize: 13, lineHeight: "20px", whiteSpace: "normal", wordBreak: "break-all" }}>
            {params.value}
          </Typography>
        ),
      },
      { field: "estadoId", headerKey: "empresa.columns.status", type: "status", width: 120 },
    ],
    [tk]
  );

  const emptyState = (() => {
    if (loadError) {
      return {
        text: t("empresa.empty.loadError"),
        action: <Button variant="outlined" onClick={onRetry}>{t("common.actions.retry")}</Button>,
      };
    }
    if (hasActiveFilters) {
      return {
        text: t("empresa.empty.noResults"),
        action: <Button variant="outlined" onClick={onClearFilters}>{t("empresa.empty.clearFilters")}</Button>,
      };
    }
    return {
      text: t("empresa.empty.noData"),
      action: (
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
          {t("empresa.actions.add")}
        </Button>
      ),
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
      rows={empresas}
      columns={columns}
      selectedRow={selectedRow}
      setSelectedRow={setSelectedRow}
      loading={loading}
      rowCount={rowCount}
      paginationModel={paginationModel}
      setPaginationModel={setPaginationModel}
      pageSizeOptions={[5, 10, 20, 50]}
      autoRowHeight
      rowsLabel={t("empresa.pagination.rowsLabel")}
      columnVisibilityModel={{ identificacion: !isXs, correo: !isXs }}
      slots={{ noRowsOverlay: NoRowsOverlay, noResultsOverlay: NoRowsOverlay }}
      sx={{ "--DataGrid-overlayHeight": "220px" }}
    />
  );
}

EmpresaGrid.propTypes = {
  empresas: PropTypes.array,
  rowCount: PropTypes.number,
  paginationModel: PropTypes.object.isRequired,
  setPaginationModel: PropTypes.func.isRequired,
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  loadError: PropTypes.bool,
  hasActiveFilters: PropTypes.bool,
  onRetry: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onClearFilters: PropTypes.func.isRequired,
};
