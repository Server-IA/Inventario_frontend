/*=============================================================================
 Nombre del archivo : Almacen.jsx
 Descripcion        : Modulo principal para la gestion de almacenes.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/almacen.    |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño según SPEC-FE-almacen con los        |
 |            |         |                      | componentes del design system.                |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de almacenes.
 * @module Almacen
 */
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Box } from "@mui/material";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import DoorFrontOutlinedIcon from "@mui/icons-material/DoorFrontOutlined";
import { useTranslation } from "react-i18next";

import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import CrudFilterModal from "@/components/common/CrudFilterModal";
import { makeLoaders, unwrap as unwrapPage } from "@/components/common/filtersLoaders";
import GridActionBar from "@/components/common/GridActionBar";
import SectionHeader from "@/components/common/SectionHeader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ColumnVisibilityMenu from "@/components/common/ColumnVisibilityMenu";
import { resolveErrorText } from "@/components/utils/apiErrors";
import AlmacenForm from "./AlmacenForm.jsx";
import AlmacenGrid from "./AlmacenGrid.jsx";
import { DEFAULT_COLUMN_VISIBILITY, HIDEABLE_COLUMNS } from "./almacenColumns";

const ESTADO_ACTIVO = 1;
const ESTADO_INACTIVO = 2;
const PAGE_SIZE = 2000;
const COLUMNS_STORAGE_KEY = "gridAlmacen:columnVisibility:v1";

const EMPTY_FILTERS = {
  sedeId: "",
  bloqueId: "",
  espacioId: "",
  paisId: "",
  deptoId: "",
  municipioId: "",
  estado: "",
};

const FILTER_SECTIONS = [
  {
    id: "location",
    labelKey: "almacen.filters.sections.location",
    helperKey: "almacen.filters.helpers.location",
    helperOnTop: true,
  },
  {
    id: "geography",
    labelKey: "almacen.filters.sections.geography",
    helperKey: "almacen.filters.helpers.geography",
    collapsible: true,
    columns: 3,
  },
  { id: "status", labelKey: "almacen.filters.sections.status", plainLabel: true },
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
 * Pantalla de almacenes: lista con filtros en modal, formulario de creación y
 * edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function Almacen() {
  const { t } = useTranslation();
  const { dashboardSection } = useParams();
  const [almacenes, setAlmacenes] = useState([]);
  const [espacios, setEspacios] = useState([]);
  const [bloques, setBloques] = useState([]);
  const [sedes, setSedes] = useState([]);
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
  const bloquesById = useMemo(() => new Map(bloques.map((bloque) => [Number(bloque.id), bloque])), [bloques]);
  const espaciosById = useMemo(() => new Map(espacios.map((espacio) => [Number(espacio.id), espacio])), [espacios]);

  const loadCatalogs = async () => {
    const params = { page: 0, size: PAGE_SIZE };
    const [sedesRes, bloquesRes, espaciosRes] = await Promise.allSettled([
      axios.get("/v1/sede", { ...headers, params }),
      axios.get("/v1/bloque", { ...headers, params }),
      axios.get("/v1/espacio", { ...headers, params }),
    ]);
    setSedes(sedesRes.status === "fulfilled" ? unwrapPage(sedesRes.value.data) : []);
    setBloques(bloquesRes.status === "fulfilled" ? unwrapPage(bloquesRes.value.data) : []);
    setEspacios(espaciosRes.status === "fulfilled" ? unwrapPage(espaciosRes.value.data) : []);
    if ([sedesRes, bloquesRes, espaciosRes].some((result) => result.status === "rejected")) {
      setMessage({ open: true, severity: "warning", text: t("almacen.messages.catalogLoadWarning") });
    }
  };

  const reloadData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await axios.get("/v1/almacen", { ...headers, params: { page: 0, size: PAGE_SIZE } });
      const list = unwrapPage(data);
      setAlmacenes(list);
      setSelectedRow((current) =>
        current ? list.find((row) => Number(row.id) === Number(current.id)) ?? null : null
      );
    } catch (error) {
      setLoadError(true);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "almacen.messages.loadError") });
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
      almacenes.map((almacen) => {
        const espacio = espaciosById.get(Number(almacen.espacioId));
        const bloque = espacio ? bloquesById.get(Number(espacio.bloqueId)) : null;
        const sede = bloque ? sedesById.get(Number(bloque.sedeId)) : null;
        return {
          ...almacen,
          estadoId: Number(almacen.estadoId),
          bloqueId: bloque ? Number(bloque.id) : "",
          sedeId: sede ? Number(sede.id) : "",
          espacioNombre: espacio?.nombre ?? "",
          espacioDetalle: [bloque?.nombre, sede?.nombre].filter(Boolean).join(" · "),
        };
      }),
    [almacenes, espaciosById, bloquesById, sedesById]
  );

  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        if (filters.espacioId && Number(row.espacioId) !== Number(filters.espacioId)) return false;
        if (filters.bloqueId && Number(row.bloqueId) !== Number(filters.bloqueId)) return false;
        if (filters.sedeId && Number(row.sedeId) !== Number(filters.sedeId)) return false;
        if (!sedeMatchesGeography(sedesById.get(Number(row.sedeId)), filters)) return false;
        if (filters.estado === "active" && row.estadoId !== ESTADO_ACTIVO) return false;
        if (filters.estado === "inactive" && row.estadoId === ESTADO_ACTIVO) return false;
        return true;
      }),
    [filters, rows, sedesById]
  );

  const activeFiltersCount = Object.keys(EMPTY_FILTERS).filter((key) => Boolean(filters[key])).length;
  const hasActiveFilters = activeFiltersCount > 0;

  const fieldsAlmacen = useMemo(
    () => [
      {
        name: "sedeId",
        section: "location",
        labelKey: "almacen.filters.headquarters",
        allLabelKey: "almacen.filters.allSedes",
        icon: <PlaceOutlinedIcon />,
        helper: (values) => {
          const sede = sedesById.get(Number(values.sedeId));
          return sede ? [sede.municipioNombre, sede.departamentoNombre].filter(Boolean).join(", ") : "";
        },
        clearChildren: ["bloqueId", "espacioId"],
        getOptions: async (values) =>
          sedes
            .filter((sede) => sedeMatchesGeography(sede, values))
            .map((sede) => ({ value: Number(sede.id), label: sede.nombre })),
      },
      {
        name: "bloqueId",
        section: "location",
        labelKey: "almacen.filters.block",
        allLabelKey: "almacen.filters.allBloques",
        icon: <ApartmentOutlinedIcon />,
        disabled: (values) => !values.sedeId,
        clearChildren: ["espacioId"],
        getOptions: async (values) =>
          bloques
            .filter((bloque) => Number(bloque.sedeId) === Number(values.sedeId))
            .map((bloque) => ({ value: Number(bloque.id), label: bloque.nombre })),
      },
      {
        name: "espacioId",
        section: "location",
        labelKey: "almacen.filters.space",
        allLabelKey: "almacen.filters.allEspacios",
        icon: <DoorFrontOutlinedIcon />,
        disabled: (values) => !values.bloqueId,
        getOptions: async (values) =>
          espacios
            .filter((espacio) => Number(espacio.bloqueId) === Number(values.bloqueId))
            .map((espacio) => ({ value: Number(espacio.id), label: espacio.nombre })),
      },
      {
        name: "paisId",
        section: "geography",
        labelKey: "almacen.filters.country",
        getOptions: filterLoaders.getPaises,
        clearChildren: ["deptoId", "municipioId", "sedeId", "bloqueId", "espacioId"],
      },
      {
        name: "deptoId",
        section: "geography",
        labelKey: "almacen.filters.department",
        getOptions: filterLoaders.getDepartamentos,
        disabled: (values) => !values.paisId,
        clearChildren: ["municipioId", "sedeId", "bloqueId", "espacioId"],
      },
      {
        name: "municipioId",
        section: "geography",
        labelKey: "almacen.filters.municipality",
        getOptions: filterLoaders.getMunicipios,
        disabled: (values) => !values.deptoId,
        clearChildren: ["sedeId", "bloqueId", "espacioId"],
      },
      {
        name: "estado",
        section: "status",
        type: "segmented",
        labelKey: "almacen.filters.status",
        options: [
          { value: "", label: t("common.statusFilter.all") },
          { value: "active", label: t("common.statusFilter.active") },
          { value: "inactive", label: t("common.statusFilter.inactive") },
        ],
      },
    ],
    [bloques, espacios, filterLoaders, sedes, sedesById, t]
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
      const { data: detalle } = await axios.get(`/v1/almacen/${selected.id}`, headers);
      await axios.put(
        `/v1/almacen/${selected.id}`,
        { ...detalle, estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO },
        headers
      );
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "almacen.messages.inactivated" : "almacen.messages.activated", { name: selected.nombre }),
      });
      setConfirmOpen(false);
      await reloadData();
    } catch (error) {
      setConfirmOpen(false);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "almacen.messages.saveError") });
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
    { labelKey: "almacen.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "almacen.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="almacen.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        onFilters={() => setOpenFilters(true)}
        onClearFilters={handleFiltersClear}
        hasActiveFilters={hasActiveFilters}
        onColumns={(event) => setColumnsAnchor(event.currentTarget)}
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

      <AlmacenGrid
        almacenes={filteredRows}
        selectedRow={selected}
        setSelectedRow={setSelectedRow}
        loading={loading}
        totalRows={almacenes.length}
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

      <AlmacenForm
        open={formOpen}
        setOpen={setFormOpen}
        formMode={formMode}
        selectedRow={formMode === "edit" ? selected : null}
        initialFilters={filters}
        sedes={sedes}
        bloques={bloques}
        espacios={espacios}
        reloadData={reloadData}
        setMessage={setMessage}
        authHeaders={headers}
      />

      <ConfirmDialog
        open={confirmOpen && Boolean(selected)}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "almacen.confirm.inactivate.title" : "almacen.confirm.activate.title", {
          name: selected?.nombre ?? "",
        })}
        description={t(isActive ? "almacen.confirm.inactivate.description" : "almacen.confirm.activate.description")}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <CrudFilterModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        titleKey="almacen.filters.title"
        descriptionKey="almacen.filters.description"
        sections={FILTER_SECTIONS}
        fields={fieldsAlmacen}
        values={filters}
        onApply={(draft) => {
          setFilters(draft);
          setOpenFilters(false);
        }}
      />
    </Box>
  );
}
