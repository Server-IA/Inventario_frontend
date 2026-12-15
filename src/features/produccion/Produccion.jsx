/*=============================================================================
 Nombre del archivo : Produccion.jsx
 Descripcion        : Listado paginado y filtrable del modulo de producciones
                      para la HU-047.1.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Migra el modulo al patron   |
 |            |         |                      | reusable con listado,       |
 |            |         |                      | filtros y manejo de acceso. |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar.jsx";
import SectionHeader from "@/components/common/SectionHeader.jsx";
import GridActionBar from "@/components/common/GridActionBar.jsx";
import AppDataGrid from "@/components/common/AppDataGrid.jsx";
import CrudFilterModal from "@/components/common/CrudFilterModal.jsx";
import ProduccionForm from "./ProduccionForm.jsx";
import {
  buildProduccionFetchParams,
  extractProduccionHeader,
  filtrosProduccionVacios,
  hasActiveProduccionFilters,
  normalizeProduccionRows,
  parseProduccionServerError,
  toProduccionFilterOptions,
  unwrapCollection,
} from "./produccionList.utils.js";

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

export default function Produccion() {
  const theme = useTheme();
  const { t } = useTranslation();
  const [rows, setRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState(filtrosProduccionVacios);
  const [draftFilters, setDraftFilters] = useState(filtrosProduccionVacios);
  const [paginationModel, setPaginationModel] = useState({ page: 0, size: 10, pageSize: 10 });
  const [rowCount, setRowCount] = useState(0);
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [accessDenied, setAccessDenied] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [lookups, setLookups] = useState({
    tiposProduccion: [],
    espacios: [],
    secciones: [],
    subsecciones: [],
  });

  const reloadData = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setAccessDenied(false);
        const produccionesResponse = await axios.get("/v1/produccion", {
          params: buildProduccionFetchParams({
            page: paginationModel.page ?? 0,
            size: paginationModel.pageSize ?? paginationModel.size ?? 10,
            filters,
          }),
        });

        if (cancelled) return;

        const header = extractProduccionHeader(produccionesResponse?.data);
        const normalizedRows = normalizeProduccionRows(produccionesResponse?.data);

        setRows(normalizedRows);
        setRowCount(header.totalElements || normalizedRows.length);
      } catch (error) {
        if (cancelled) return;

        const parsedError = parseProduccionServerError(error);
        setRows([]);
        setRowCount(0);

        if (parsedError.status === 403) {
          setAccessDenied(true);
        }

        setMessage({
          open: true,
          severity: "error",
          text:
            parsedError.detail ||
            t(`produccion.messages.${parsedError.messageKey}`, {
              defaultValue: "No fue posible cargar el listado de producciones.",
            }),
        });
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [filters, paginationModel.page, paginationModel.pageSize, paginationModel.size, reloadKey, t]);

  useEffect(() => {
    let cancelled = false;

    const loadLookups = async () => {
      const [tiposResult, espaciosResult, seccionesResult, subseccionesResult] =
        await Promise.allSettled([
          axios.get("/v1/items/tipo_produccion/0"),
          axios.get("/v1/espacio", { params: { page: 0, size: 2000 } }),
          axios.get("/v1/seccion", { params: { page: 0, size: 2000 } }),
          axios.get("/v1/subseccion", { params: { page: 0, size: 2000 } }),
        ]);

      if (cancelled) return;

      const fallbackRows = rows;
      const nextLookups = {
        tiposProduccion:
          tiposResult.status === "fulfilled"
            ? unwrapCollection(tiposResult.value?.data)
            : toProduccionFilterOptions(
                fallbackRows,
                ["tipoProduccionId"],
                ["tipoProduccionNombre"],
              ),
        espacios:
          espaciosResult.status === "fulfilled"
            ? unwrapCollection(espaciosResult.value?.data)
            : toProduccionFilterOptions(fallbackRows, ["espacioId"], ["espacioNombre"]),
        secciones:
          seccionesResult.status === "fulfilled"
            ? unwrapCollection(seccionesResult.value?.data)
            : toProduccionFilterOptions(fallbackRows, ["seccionId"], ["seccionNombre"]),
        subsecciones:
          subseccionesResult.status === "fulfilled"
            ? unwrapCollection(subseccionesResult.value?.data)
            : toProduccionFilterOptions(fallbackRows, ["subseccionId"], ["subseccionNombre"]),
      };

      setLookups(nextLookups);
    };

    loadLookups().catch(() => {
      // Los catálogos no deben bloquear el listado principal.
    });

    return () => {
      cancelled = true;
    };
  }, [rows]);

  const hasFilters = useMemo(
    () => hasActiveProduccionFilters(filters),
    [filters],
  );

  useEffect(() => {
    if (!selectedRow?.id) return;

    const stillVisible = rows.some((row) => row.id === selectedRow.id);
    if (!stillVisible) {
      setSelectedRow(null);
    }
  }, [rows, selectedRow]);

  const tipoProduccionOptions = useMemo(
    () =>
      lookups.tiposProduccion.map((item) => ({
        value: item.id ?? item.value,
        label: item.name ?? item.nombre ?? item.label ?? String(item.id),
      })),
    [lookups.tiposProduccion],
  );

  const espacioOptions = useMemo(
    () =>
      lookups.espacios.map((item) => ({
        value: item.id ?? item.value,
        label: item.nombre ?? item.name ?? item.label ?? String(item.id),
      })),
    [lookups.espacios],
  );

  const seccionOptions = useMemo(() => {
    const filteredSecciones = draftFilters.espacioId
      ? lookups.secciones.filter(
          (item) => String(item?.espacioId ?? item?.espacio?.id ?? "") === String(draftFilters.espacioId),
        )
      : lookups.secciones;

    return filteredSecciones.map((item) => ({
      value: item.id ?? item.value,
      label: item.nombre ?? item.name ?? item.label ?? String(item.id),
    }));
  }, [draftFilters.espacioId, lookups.secciones]);

  const subseccionOptions = useMemo(() => {
    const filteredSubsecciones = draftFilters.seccionId
      ? lookups.subsecciones.filter(
          (item) => String(item?.seccionId ?? item?.seccion?.id ?? "") === String(draftFilters.seccionId),
        )
      : lookups.subsecciones;

    return filteredSubsecciones.map((item) => ({
      value: item.id ?? item.value,
      label: item.nombre ?? item.name ?? item.label ?? String(item.id),
    }));
  }, [draftFilters.seccionId, lookups.subsecciones]);

  const columns = useMemo(
    () => [
      {
        field: "nombre",
        headerKey: "produccion.columns.nombre",
        headerName: "Nombre",
        flex: 1.4,
        minWidth: 180,
      },
      {
        field: "tipoProduccionNombre",
        headerKey: "produccion.columns.tipoProduccion",
        headerName: "Tipo de producción",
        flex: 1.2,
        minWidth: 180,
      },
      {
        field: "fechaInicio",
        headerKey: "produccion.columns.fechaInicio",
        headerName: "Fecha de inicio",
        type: "date",
        flex: 1,
        minWidth: 160,
      },
      {
        field: "fechaFinal",
        headerKey: "produccion.columns.fechaFinal",
        headerName: "Fecha de finalización",
        type: "date",
        flex: 1,
        minWidth: 170,
      },
      {
        field: "espacioNombre",
        headerKey: "produccion.columns.espacio",
        headerName: "Espacio",
        flex: 1,
        minWidth: 160,
      },
      {
        field: "seccionNombre",
        headerKey: "produccion.columns.seccion",
        headerName: "Sección",
        flex: 1,
        minWidth: 160,
      },
      {
        field: "subseccionNombre",
        headerKey: "produccion.columns.subseccion",
        headerName: "Subsección",
        flex: 1,
        minWidth: 170,
      },
    ],
    [],
  );

  const localeText = useMemo(
    () => ({
      noRowsLabel: hasFilters
        ? t(
            "produccion.messages.noResults",
            "No se encontraron producciones con los filtros aplicados.",
          )
        : t(
            "produccion.messages.empty",
            "No hay producciones activas para mostrar.",
          ),
    }),
    [hasFilters, t],
  );

  const activeChips = useMemo(() => {
    const findLabel = (options, value) =>
      options.find((option) => String(option.value) === String(value))?.label ?? value;

    const chips = [];

    if (filters.nombre) {
      chips.push({
        key: "nombre",
        label: `${t("produccion.filters.nombre", "Nombre")}: ${filters.nombre}`,
        onDelete: () => setFilters((previous) => ({ ...previous, nombre: "" })),
      });
    }

    if (filters.tipoProduccionId) {
      chips.push({
        key: "tipoProduccionId",
        label: `${t("produccion.filters.tipoProduccion", "Tipo de producción")}: ${findLabel(
          tipoProduccionOptions,
          filters.tipoProduccionId,
        )}`,
        onDelete: () =>
          setFilters((previous) => ({ ...previous, tipoProduccionId: "" })),
      });
    }

    if (filters.fechaInicioDesde) {
      chips.push({
        key: "fechaInicioDesde",
        label: `${t("produccion.filters.fechaInicioDesde", "Fecha inicial")}: ${filters.fechaInicioDesde}`,
        onDelete: () =>
          setFilters((previous) => ({ ...previous, fechaInicioDesde: "" })),
      });
    }

    if (filters.fechaFinalHasta) {
      chips.push({
        key: "fechaFinalHasta",
        label: `${t("produccion.filters.fechaFinalHasta", "Fecha final")}: ${filters.fechaFinalHasta}`,
        onDelete: () =>
          setFilters((previous) => ({ ...previous, fechaFinalHasta: "" })),
      });
    }

    if (filters.espacioId) {
      chips.push({
        key: "espacioId",
        label: `${t("produccion.filters.espacio", "Espacio")}: ${findLabel(
          espacioOptions,
          filters.espacioId,
        )}`,
        onDelete: () =>
          setFilters((previous) => ({
            ...previous,
            espacioId: "",
            seccionId: "",
            subseccionId: "",
          })),
      });
    }

    if (filters.seccionId) {
      chips.push({
        key: "seccionId",
        label: `${t("produccion.filters.seccion", "Sección")}: ${findLabel(
          seccionOptions,
          filters.seccionId,
        )}`,
        onDelete: () =>
          setFilters((previous) => ({ ...previous, seccionId: "", subseccionId: "" })),
      });
    }

    if (filters.subseccionId) {
      chips.push({
        key: "subseccionId",
        label: `${t("produccion.filters.subseccion", "Subsección")}: ${findLabel(
          subseccionOptions,
          filters.subseccionId,
        )}`,
        onDelete: () =>
          setFilters((previous) => ({ ...previous, subseccionId: "" })),
      });
    }

    return chips;
  }, [
    filters,
    espacioOptions,
    seccionOptions,
    subseccionOptions,
    t,
    tipoProduccionOptions,
  ]);

  const filterFields = useMemo(
    () => [
      {
        name: "nombre",
        type: "text",
        labelKey: "produccion.filters.nombre",
        placeholderKey: "produccion.filters.nombrePlaceholder",
      },
      {
        name: "tipoProduccionId",
        type: "searchableSelect",
        labelKey: "produccion.filters.tipoProduccion",
        placeholderKey: "produccion.filters.searchPlaceholder",
        options: tipoProduccionOptions,
      },
      {
        name: "fechaInicioDesde",
        type: "date",
        labelKey: "produccion.filters.fechaInicioDesde",
      },
      {
        name: "fechaFinalHasta",
        type: "date",
        labelKey: "produccion.filters.fechaFinalHasta",
      },
      {
        name: "espacioId",
        type: "searchableSelect",
        labelKey: "produccion.filters.espacio",
        placeholderKey: "produccion.filters.searchPlaceholder",
        options: espacioOptions,
        clearChildren: ["seccionId", "subseccionId"],
      },
      {
        name: "seccionId",
        type: "searchableSelect",
        labelKey: "produccion.filters.seccion",
        placeholderKey: "produccion.filters.searchPlaceholder",
        options: seccionOptions,
        disabled: (values) => !values.espacioId,
        clearChildren: ["subseccionId"],
      },
      {
        name: "subseccionId",
        type: "searchableSelect",
        labelKey: "produccion.filters.subseccion",
        placeholderKey: "produccion.filters.searchPlaceholder",
        options: subseccionOptions,
        disabled: (values) => !values.seccionId,
      },
    ],
    [espacioOptions, seccionOptions, subseccionOptions, tipoProduccionOptions],
  );

  const handleApplyFilters = () => {
    setFilters({ ...draftFilters });
    setPaginationModel((previous) => ({ ...previous, page: 0 }));
    setFiltersOpen(false);
  };

  const handleClearFilters = () => {
    setFilters(filtrosProduccionVacios);
    setDraftFilters(filtrosProduccionVacios);
    setPaginationModel((previous) => ({ ...previous, page: 0 }));
  };

  const handleDraftFilterChange = ({ name, value }) => {
    setDraftFilters((previous) => ({ ...previous, [name]: value }));
  };

  const openFilters = () => {
    setDraftFilters(filters);
    setFiltersOpen(true);
  };

  const handleOpenCreate = () => {
    setFormMode("create");
    setSelectedRow(null);
    setFormOpen(true);
  };

  const handleOpenEdit = () => {
    if (!selectedRow?.id) return;
    setFormMode("edit");
    setFormOpen(true);
  };

  const handleOpenDelete = () => {
    if (!selectedRow?.id) return;
    setDeleteOpen(true);
  };

  const handleCloseDelete = () => {
    if (deleteLoading) return;
    setDeleteOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!selectedRow?.id) {
      setDeleteOpen(false);
      return;
    }

    try {
      setDeleteLoading(true);
      await axios.delete(`/v1/produccion/${selectedRow.id}`);
      setMessage({
        open: true,
        severity: "success",
        text: t(
          "produccion.messages.deleted",
          "Producción eliminada correctamente.",
        ),
      });
      setSelectedRow(null);
      setDeleteOpen(false);
      reloadData();
    } catch (error) {
      const detail =
        error?.response?.data?.detail ??
        error?.response?.data?.message ??
        error?.response?.data?.mensaje ??
        "";

      setMessage({
        open: true,
        severity: "error",
        text:
          detail ||
          t(
            "produccion.messages.deleteError",
            "No fue posible eliminar la producción.",
          ),
      });
      setDeleteOpen(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  const dialogSurfaceSx = useMemo(
    () => ({
      borderRadius: 4,
      bgcolor: theme.palette.mode === "dark" ? "#1f302d" : "#f6fbf8",
      border: `1px solid ${alpha(
        theme.palette.mode === "dark" ? "#dfeae6" : "#173f39",
        theme.palette.mode === "dark" ? 0.12 : 0.08,
      )}`,
      boxShadow:
        theme.palette.mode === "dark"
          ? "0 18px 40px rgba(0,0,0,0.34)"
          : "0 18px 40px rgba(23,63,57,0.16)",
    }),
    [theme.palette.mode],
  );

  const dialogQuestionCardSx = useMemo(
    () => ({
      borderRadius: 3,
      px: { xs: 2, sm: 2.5 },
      py: { xs: 2, sm: 2.25 },
      bgcolor:
        theme.palette.mode === "dark"
          ? alpha("#dfeae6", 0.04)
          : alpha("#173f39", 0.04),
      border: `1px solid ${alpha(
        theme.palette.mode === "dark" ? "#dfeae6" : "#173f39",
        theme.palette.mode === "dark" ? 0.08 : 0.1,
      )}`,
    }),
    [theme.palette.mode],
  );

  return (
    <Box p={2}>
      <SectionHeader titleKey="produccion.title" />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <GridActionBar
        onAdd={handleOpenCreate}
        onUpdate={handleOpenEdit}
        onDelete={handleOpenDelete}
        onFilters={openFilters}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasFilters}
        canAdd={!accessDenied}
        canUpdate={!accessDenied && Boolean(selectedRow?.id)}
        canDelete={!accessDenied && Boolean(selectedRow?.id)}
        labels={{ filters: t("common.actions.filters") }}
      />

      {activeChips.length > 0 && (
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mb: 2 }}>
          {activeChips.map((chip) => (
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

      {accessDenied ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {t(
            "produccion.messages.forbidden",
            "No tiene permisos para consultar el módulo de producciones.",
          )}
        </Alert>
      ) : (
        <>
          <AppDataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            rowCount={rowCount}
            paginationModel={paginationModel}
            setPaginationModel={setPaginationModel}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            localeText={localeText}
            selectedRow={selectedRow}
            setSelectedRow={setSelectedRow}
            columnVisibilityKey="gridProduccion:listado:v2"
            containerSx={{ borderRadius: 4 }}
          />

          {!loading && hasFilters && rowCount === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              {t(
                "produccion.messages.noResults",
                "No se encontraron producciones con los filtros aplicados.",
              )}
            </Typography>
          )}
        </>
      )}

      <CrudFilterModal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        titleKey="produccion.filters.title"
        fields={filterFields}
        values={draftFilters}
        onChange={handleDraftFilterChange}
        onApply={handleApplyFilters}
        onClear={() => setDraftFilters(filtrosProduccionVacios)}
      />

      <ProduccionForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setFormMode("create");
        }}
        formMode={formMode}
        selectedRow={formMode === "edit" ? selectedRow : null}
        onSaved={() => {
          setFormOpen(false);
          setFormMode("create");
          setPaginationModel((previous) => ({ ...previous, page: 0 }));
          reloadData();
        }}
        setMessage={setMessage}
        initialLookups={{
          tiposProduccion: lookups.tiposProduccion,
          espacios: lookups.espacios,
          secciones: lookups.secciones,
          subsecciones: lookups.subsecciones,
        }}
      />

      <Dialog
        open={deleteOpen}
        onClose={handleCloseDelete}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: dialogSurfaceSx }}
      >
        <DialogTitle
          sx={{
            pb: 1,
            px: { xs: 2.5, sm: 3 },
            pt: { xs: 2.5, sm: 3 },
            color: theme.palette.mode === "dark" ? "#dfeae6" : "#173f39",
            fontWeight: 700,
            textAlign: "center",
          }}
        >
          {t("produccion.delete.title", "Eliminar producción")}
        </DialogTitle>
        <DialogContent
          dividers
          sx={{
            px: { xs: 2.5, sm: 3 },
            py: { xs: 2, sm: 2.5 },
            borderColor: alpha(theme.palette.divider, 0.6),
          }}
        >
          <Box sx={dialogQuestionCardSx}>
            <Typography
              variant="body1"
              sx={{
                color: theme.palette.mode === "dark" ? "#f3f7f5" : "#173f39",
                fontSize: { xs: "0.98rem", sm: "1rem" },
                lineHeight: 1.65,
                textAlign: "center",
              }}
            >
              {t(
                "produccion.delete.message",
                {
                  defaultValue:
                    '¿Está seguro que desea inactivar la producción "{{name}}"?',
                  name: selectedRow?.nombre ?? "",
                },
              )}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            px: { xs: 2.5, sm: 3 },
            py: { xs: 2, sm: 2.5 },
            gap: 1.25,
            justifyContent: "center",
          }}
        >
          <Button
            onClick={handleCloseDelete}
            disabled={deleteLoading}
            sx={{
              minWidth: 118,
              borderRadius: 999,
              px: 2.5,
            }}
          >
            {t("common.actions.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleteLoading}
            sx={{
              minWidth: 118,
              borderRadius: 999,
              px: 2.75,
              boxShadow: "none",
            }}
          >
            {t("produccion.delete.confirmAction", "Inactivar")}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
