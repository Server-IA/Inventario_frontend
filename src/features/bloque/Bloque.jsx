/*=============================================================================
 Nombre del archivo : Bloque.jsx
 Descripcion        : Modulo principal para la gestion de bloques.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/bloque.     |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño según Figma y SPEC-FE-bloque.        |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de bloques.
 * @module Bloque
 */
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";

import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import CrudFilterModal from "@/components/common/CrudFilterModal";
import { makeLoaders, unwrap as unwrapPage } from "@/components/common/filtersLoaders";
import GridActionBar from "@/components/common/GridActionBar";
import SectionHeader from "@/components/common/SectionHeader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ColumnVisibilityMenu from "@/components/common/ColumnVisibilityMenu";
import { resolveErrorText } from "@/components/utils/apiErrors";
import BloqueForm from "./BloqueForm.jsx";
import BloqueGrid from "./BloqueGrid.jsx";
import { DEFAULT_COLUMN_VISIBILITY, HIDEABLE_COLUMNS } from "./bloqueColumns";

const ESTADO_ACTIVO = 1;
const ESTADO_INACTIVO = 2;
const PAGE_SIZE = 2000;
const COLUMNS_STORAGE_KEY = "gridBloque:columnVisibility:v1";

const EMPTY_FILTERS = {
  sedeId: "",
  tipoBloqueId: "",
  paisId: "",
  deptoId: "",
  municipioId: "",
  estado: "",
};

const FILTER_SECTIONS = [
  { id: "location", labelKey: "bloque.filters.sections.location", helperKey: "bloque.filters.helpers.location" },
  {
    id: "geography",
    labelKey: "bloque.filters.sections.geography",
    helperKey: "bloque.filters.helpers.geography",
    collapsible: true,
    columns: 3,
  },
  { id: "status", labelKey: "bloque.filters.sections.status" },
];

/**
 * Lee de localStorage las columnas que eligió el usuario.
 * @returns {Object}
 */
const loadColumnModel = () => {
  try {
    const raw = localStorage.getItem(COLUMNS_STORAGE_KEY);
    return raw ? { ...DEFAULT_COLUMN_VISIBILITY, ...JSON.parse(raw) } : DEFAULT_COLUMN_VISIBILITY;
  } catch {
    return DEFAULT_COLUMN_VISIBILITY;
  }
};

/**
 * Indica si una sede está dentro de la geografía elegida.
 * @param {Object} sede Sede del listado.
 * @param {Object} values Filtros con `paisId`, `deptoId` y `municipioId`.
 * @returns {boolean}
 */
const sedeMatchesGeography = (sede, values) => {
  if (!sede) return !values.paisId && !values.deptoId && !values.municipioId;
  if (values.paisId && Number(sede.paisId) !== Number(values.paisId)) return false;
  if (values.deptoId && Number(sede.departamentoId) !== Number(values.deptoId)) return false;
  if (values.municipioId && Number(sede.municipioId) !== Number(values.municipioId)) return false;
  return true;
};

/**
 * Pantalla de bloques: lista con filtros en modal, formulario de creación y
 * edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function Bloque() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { dashboardSection } = useParams();
  const [bloques, setBloques] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [tiposBloque, setTiposBloque] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [openFilters, setOpenFilters] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [columnModel, setColumnModel] = useState(loadColumnModel);
  const [columnsAnchor, setColumnsAnchor] = useState(null);
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });

  const token = localStorage.getItem("token");
  const headers = useMemo(() => ({ headers: { Authorization: `Bearer ${token}` } }), [token]);
  const filterLoaders = useMemo(() => makeLoaders(headers), [headers]);

  const sedesById = useMemo(() => new Map(sedes.map((sede) => [Number(sede.id), sede])), [sedes]);
  const tiposById = useMemo(() => new Map(tiposBloque.map((tipo) => [Number(tipo.id), tipo])), [tiposBloque]);

  const loadCatalogs = async () => {
    const [sedesRes, tiposRes] = await Promise.allSettled([
      axios.get("/v1/sede", { ...headers, params: { page: 0, size: PAGE_SIZE } }),
      axios.get("/v1/tipo_bloque", headers),
    ]);
    setSedes(sedesRes.status === "fulfilled" ? unwrapPage(sedesRes.value.data) : []);
    setTiposBloque(tiposRes.status === "fulfilled" && Array.isArray(tiposRes.value.data) ? tiposRes.value.data : []);
    if (sedesRes.status === "rejected" || tiposRes.status === "rejected") {
      setMessage({ open: true, severity: "warning", text: t("bloque.messages.catalogLoadWarning") });
    }
  };

  const reloadData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await axios.get("/v1/bloque", { ...headers, params: { page: 0, size: PAGE_SIZE } });
      const list = unwrapPage(data);
      setBloques(list);
      setSelectedRow((current) =>
        current ? list.find((row) => Number(row.id) === Number(current.id)) ?? null : null
      );
    } catch (error) {
      setLoadError(true);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "bloque.messages.loadError") });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogs();
    reloadData();
  }, []);

  const rows = useMemo(
    () =>
      bloques.map((bloque) => {
        const sede = sedesById.get(Number(bloque.sedeId));
        return {
          ...bloque,
          estadoId: Number(bloque.estadoId),
          sedeNombre: sede?.nombre ?? "",
          sedeUbicacion: [sede?.municipioNombre, sede?.departamentoNombre].filter(Boolean).join(", "),
          tipoBloqueNombre: tiposById.get(Number(bloque.tipoBloqueId))?.nombre ?? "",
        };
      }),
    [bloques, sedesById, tiposById]
  );

  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        if (filters.sedeId && Number(row.sedeId) !== Number(filters.sedeId)) return false;
        if (filters.tipoBloqueId && Number(row.tipoBloqueId) !== Number(filters.tipoBloqueId)) return false;
        if (!sedeMatchesGeography(sedesById.get(Number(row.sedeId)), filters)) return false;
        if (filters.estado === "active" && row.estadoId !== ESTADO_ACTIVO) return false;
        if (filters.estado === "inactive" && row.estadoId === ESTADO_ACTIVO) return false;
        return true;
      }),
    [filters, rows, sedesById]
  );

  const activeFiltersCount = Object.keys(EMPTY_FILTERS).filter((key) => Boolean(filters[key])).length;
  const hasActiveFilters = activeFiltersCount > 0;

  const fieldsBloque = useMemo(
    () => [
      {
        name: "sedeId",
        section: "location",
        labelKey: "bloque.filters.sede",
        allLabelKey: "bloque.filters.allSedes",
        getOptions: async (values) =>
          sedes
            .filter((sede) => sedeMatchesGeography(sede, values))
            .map((sede) => ({ value: Number(sede.id), label: sede.nombre })),
      },
      {
        name: "tipoBloqueId",
        section: "location",
        labelKey: "bloque.filters.type",
        allLabelKey: "bloque.filters.allTypes",
        options: tiposBloque.map((tipo) => ({ value: Number(tipo.id), label: tipo.nombre })),
      },
      {
        name: "paisId",
        section: "geography",
        labelKey: "bloque.filters.country",
        getOptions: filterLoaders.getPaises,
        clearChildren: ["deptoId", "municipioId", "sedeId"],
      },
      {
        name: "deptoId",
        section: "geography",
        labelKey: "bloque.filters.department",
        getOptions: filterLoaders.getDepartamentos,
        disabled: (values) => !values.paisId,
        clearChildren: ["municipioId", "sedeId"],
      },
      {
        name: "municipioId",
        section: "geography",
        labelKey: "bloque.filters.municipality",
        getOptions: filterLoaders.getMunicipios,
        disabled: (values) => !values.deptoId,
        clearChildren: ["sedeId"],
      },
      {
        name: "estado",
        section: "status",
        type: "segmented",
        labelKey: "bloque.filters.status",
        options: [
          { value: "", label: t("common.statusFilter.all") },
          { value: "active", label: t("common.statusFilter.active") },
          { value: "inactive", label: t("common.statusFilter.inactive") },
        ],
      },
    ],
    [filterLoaders, sedes, tiposBloque, t]
  );

  useEffect(() => {
    if (selectedRow && !filteredRows.some((row) => Number(row.id) === Number(selectedRow.id))) {
      setSelectedRow(null);
    }
  }, [filteredRows, selectedRow]);

  const selected = useMemo(
    () => (selectedRow ? rows.find((row) => Number(row.id) === Number(selectedRow.id)) ?? null : null),
    [rows, selectedRow]
  );
  const isActive = selected?.estadoId === ESTADO_ACTIVO;

  const handleConfirmToggle = async () => {
    if (!selected) return;
    setToggling(true);
    try {
      const { data: detalle } = await axios.get(`/v1/bloque/${selected.id}`, headers);
      await axios.put(
        `/v1/bloque/${selected.id}`,
        { ...detalle, estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO },
        headers
      );
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "bloque.messages.inactivated" : "bloque.messages.activated", { name: selected.nombre }),
      });
      setConfirmOpen(false);
      await reloadData();
    } catch (error) {
      setConfirmOpen(false);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "bloque.messages.saveError") });
      if (error?.response?.status === 404) await reloadData();
    } finally {
      setToggling(false);
    }
  };

  const handleColumnModelChange = (model) => {
    setColumnModel(model);
    try {
      localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(model));
    } catch {
      // Sin localStorage la elección solo dura mientras la pantalla esté abierta.
    }
  };

  const handleFiltersClear = () => {
    setFilters(EMPTY_FILTERS);
    setOpenFilters(false);
  };

  const openCreate = () => {
    setFormMode("create");
    setFormOpen(true);
  };

  const breadcrumbs = [
    { labelKey: "bloque.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "bloque.breadcrumbs.locations" },
    { labelKey: "bloque.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="bloque.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        onFilters={() => setOpenFilters(true)}
        onClearFilters={handleFiltersClear}
        hasActiveFilters={hasActiveFilters}
        onColumns={(event) => setColumnsAnchor(event.currentTarget)}
        extraActions={
          <Button
            variant="outlined"
            startIcon={<SellOutlinedIcon />}
            onClick={() => navigate(`/${dashboardSection}/tipo_bloque`)}
          >
            {t("bloque.actions.tiposBloque")}
          </Button>
        }
        onAdd={openCreate}
        onUpdate={() => {
          setFormMode("edit");
          setFormOpen(true);
        }}
        onToggleState={() => setConfirmOpen(true)}
        canAdd={!loading}
        canUpdate={Boolean(selected) && !loading}
        canToggleState={Boolean(selected) && !loading}
        toggleStateMode={selected && !isActive ? "activate" : "inactivate"}
        labels={{
          filters: hasActiveFilters
            ? `${t("common.actions.filters")} (${activeFiltersCount})`
            : t("common.actions.filters"),
        }}
      />

      <BloqueGrid
        bloques={filteredRows}
        selectedRow={selected}
        setSelectedRow={setSelectedRow}
        loading={loading}
        totalRows={bloques.length}
        loadError={loadError}
        hasActiveFilters={hasActiveFilters}
        onRetry={reloadData}
        onAdd={openCreate}
        onClearFilters={handleFiltersClear}
        columnVisibilityModel={columnModel}
      />

      <ColumnVisibilityMenu
        anchorEl={columnsAnchor}
        onClose={() => setColumnsAnchor(null)}
        columns={HIDEABLE_COLUMNS.map((column) => ({ field: column.field, label: t(column.headerKey) }))}
        model={columnModel}
        onChange={handleColumnModelChange}
        onReset={() => handleColumnModelChange(DEFAULT_COLUMN_VISIBILITY)}
      />

      <BloqueForm
        open={formOpen}
        setOpen={setFormOpen}
        formMode={formMode}
        selectedRow={formMode === "edit" ? selected : null}
        initialSedeId={filters.sedeId}
        sedes={sedes}
        tiposBloque={tiposBloque}
        reloadData={reloadData}
        setMessage={setMessage}
        authHeaders={headers}
      />

      <ConfirmDialog
        open={confirmOpen && Boolean(selected)}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "bloque.confirm.inactivate.title" : "bloque.confirm.activate.title", {
          name: selected?.nombre ?? "",
        })}
        description={t(isActive ? "bloque.confirm.inactivate.description" : "bloque.confirm.activate.description")}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <CrudFilterModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        titleKey="bloque.filters.title"
        descriptionKey="bloque.filters.description"
        sections={FILTER_SECTIONS}
        fields={fieldsBloque}
        values={filters}
        onApply={(draft) => {
          setFilters(draft);
          setOpenFilters(false);
        }}
      />
    </Box>
  );
}
