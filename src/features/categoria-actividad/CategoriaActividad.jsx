/*=============================================================================
 Nombre del archivo : CategoriaActividad.jsx
 Descripcion        : Módulo Gestión de Categorías de Actividad del subsistema Costos.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-04 | 0.4.0   | Alexander Lozada     | Listado paginado con        |
 |            |         |                      | filtros por nombre y estado |
 |            |         |                      | (HU-048.1).                 |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { useEffect, useMemo, useState } from "react";
import { Box, Chip, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import axios from "@/components/axiosConfig.js";
import SectionHeader from "@/components/common/SectionHeader.jsx";
import GridActionBar from "@/components/common/GridActionBar.jsx";
import AppDataGrid from "@/components/common/AppDataGrid.jsx";
import MessageSnackBar from "@/components/MessageSnackBar.jsx";
import FiltroCategoriaActividad from "./CategoriaActividadFilter.jsx";
import { filtrosVacios, toParams, parseServerError } from "./categoriaActividadValidation";

export default function CategoriaActividad() {
  const { t } = useTranslation();
  const [selectedRow, setSelectedRow] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filtros, setFiltros] = useState(filtrosVacios);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });

  const params = useMemo(() => toParams(filtros), [filtros]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    axios
      .get("/v1/categorias-actividad", {
        params: { page: paginationModel.page, size: paginationModel.pageSize, ...params },
      })
      .then(({ data }) => {
        if (cancelled) return;
        setRows(Array.isArray(data?.data) ? data.data : []);
        setRowCount(data?.header?.totalElements ?? 0);
      })
      .catch((error) => {
        if (cancelled) return;
        setRows([]);
        setRowCount(0);
        setMessage({
          open: true,
          severity: "error",
          text: parseServerError(error).detail || t("costos.categoriaActividad.messages.listError"),
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [paginationModel, params, t]);

  const applyFilters = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    setSelectedRow(null);
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    setFiltersOpen(false);
  };

  const columns = useMemo(
    () => [
      { field: "nombre", headerKey: "costos.categoriaActividad.columns.nombre", flex: 1.2, minWidth: 160 },
      {
        field: "descripcion",
        headerKey: "costos.categoriaActividad.columns.descripcion",
        flex: 2,
        minWidth: 220,
        valueGetter: (params) => params.value || "-",
      },
      { field: "estadoNombre", headerKey: "costos.categoriaActividad.columns.estado", statusChip: true, width: 120 },
    ],
    []
  );

  const localeText = useMemo(
    () => ({
      noRowsLabel: t(
        Object.keys(params).length > 0
          ? "costos.categoriaActividad.grid.noResults"
          : "costos.categoriaActividad.grid.empty"
      ),
    }),
    [params, t]
  );

  const chips = [];
  if (params.nombre) {
    chips.push({
      key: "nombre",
      label: `${t("costos.categoriaActividad.filters.nombre")}: ${params.nombre}`,
      onDelete: () => applyFilters({ ...filtros, nombre: "" }),
    });
  }
  if (params.estadoId) {
    chips.push({
      key: "estadoId",
      label: `${t("costos.categoriaActividad.filters.estado")}: ${
        params.estadoId === 1 ? t("common.labels.active", "Activo") : t("common.labels.inactive", "Inactivo")
      }`,
      onDelete: () => applyFilters({ ...filtros, estadoId: "" }),
    });
  }

  return (
    <Box p={2}>
      <SectionHeader titleKey="costos.categoriaActividad.title" />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <GridActionBar
        canAdd={false}
        canUpdate={false}
        showDelete={false}
        onFilters={() => setFiltersOpen(true)}
        onClearFilters={() => applyFilters(filtrosVacios)}
        hasActiveFilters={chips.length > 0}
      />

      {chips.length > 0 && (
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mb: 2 }}>
          {chips.map((chip) => (
            <Chip
              key={chip.key}
              size="small"
              label={chip.label}
              onDelete={chip.onDelete}
              color="primary"
              variant="outlined"
            />
          ))}
        </Stack>
      )}

      <FiltroCategoriaActividad
        open={filtersOpen}
        filtros={filtros}
        onApply={applyFilters}
        onClose={() => setFiltersOpen(false)}
      />

      <AppDataGrid
        columns={columns}
        rows={rows}
        loading={loading}
        rowCount={rowCount}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        pageSizeOptions={[5, 10, 20, 50]}
        localeText={localeText}
        containerSx={{ borderRadius: 4 }}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </Box>
  );
}
