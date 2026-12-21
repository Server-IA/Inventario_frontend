/*=============================================================================
 Nombre del archivo : Sede.jsx
 Descripcion        : Modulo principal para la gestion de sedes.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-09-21 | 0.4.0   | Cesar Medina         | Estandariza la vista,       |
 |            |         |                      | agrega cascada geografica   |
 |            |         |                      | y filtros por pais,         |
 |            |         |                      | departamento y municipio.   |
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a        |
 |            |         |                      | src/features/sede.          |
 | 2026-10-23 | 0.4.0   | Cesar Medina         | Prioriza campos geograficos |
 |            |         |                      | planos del backend y evita  |
 |            |         |                      | cargas redundantes en       |
 |            |         |                      | filtros cerrados.           |
 | 2026-10-05 | 0.4.0   | Cesar Medina         | Corrige carga parcial de    |
 |            |         |                      | catalogos y preserva grupo  |
 |            |         |                      | y tipo de sede si otros     |
 |            |         |                      | endpoints fallan.           |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Rediseño según Figma:       |
 |            |         |                      | Inactivar/Activar, filtros  |
 |            |         |                      | por tipo y estado.          |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Menú de columnas visibles.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Gestión de sedes.
 * @module Sede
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
import SedeForm from "./SedeForm.jsx";
import SedeGrid from "./SedeGrid.jsx";
import { DEFAULT_COLUMN_VISIBILITY, HIDEABLE_COLUMNS } from "./sedeColumns";

const ESTADO_ACTIVO = 1;
const ESTADO_INACTIVO = 2;

const EMPTY_FILTERS = {
  paisId: "",
  deptoId: "",
  municipioId: "",
  tipoSedeId: "",
  estado: "",
};

const FILTER_SECTIONS = [
  { id: "location", labelKey: "sede.filters.sections.location", helperKey: "sede.filters.helpers.location", columns: 3 },
  { id: "classification", labelKey: "sede.filters.sections.classification" },
  { id: "status", labelKey: "sede.filters.sections.status" },
];

const COLUMNS_STORAGE_KEY = "gridSede:columnVisibility:v3";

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

const asItemsArray = (data) => (Array.isArray(data) ? data : []);
const asNamedItem = (item) => ({
  ...item,
  id: Number(item?.id),
  nombre: item?.nombre ?? item?.name ?? String(item?.id ?? ""),
  name: item?.name ?? item?.nombre ?? String(item?.id ?? ""),
});

/**
 * Pantalla de sedes: lista con filtros en modal, formulario de creación y
 * edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function Sede() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { dashboardSection } = useParams();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [openFilters, setOpenFilters] = useState(false);
  const [gruposItems, setGruposItems] = useState([]);
  const [tiposSedeItems, setTiposSedeItems] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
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

  const tiposSedeForm = useMemo(
    () => tiposSedeItems.map((tipo) => ({ id: Number(tipo.id), nombre: tipo.nombre })),
    [tiposSedeItems]
  );
  const gruposForm = useMemo(
    () => gruposItems.map((grupo) => ({ id: Number(grupo.id), nombre: grupo.nombre })),
    [gruposItems]
  );

  const fieldsSede = useMemo(
    () => [
      {
        name: "paisId",
        section: "location",
        labelKey: "sede.filters.country",
        getOptions: filterLoaders.getPaises,
        clearChildren: ["deptoId", "municipioId"],
      },
      {
        name: "deptoId",
        section: "location",
        labelKey: "sede.filters.department",
        getOptions: filterLoaders.getDepartamentos,
        dependsOn: ["paisId"],
        disabled: (values) => !values.paisId,
        clearChildren: ["municipioId"],
      },
      {
        name: "municipioId",
        section: "location",
        labelKey: "sede.filters.municipality",
        getOptions: filterLoaders.getMunicipios,
        dependsOn: ["deptoId"],
        disabled: (values) => !values.deptoId,
      },
      {
        name: "tipoSedeId",
        section: "classification",
        labelKey: "sede.filters.type",
        allLabelKey: "sede.filters.allTypes",
        options: tiposSedeForm.map((tipo) => ({ value: tipo.id, label: tipo.nombre })),
      },
      {
        name: "estado",
        section: "status",
        type: "segmented",
        labelKey: "sede.filters.status",
        options: [
          { value: "", label: t("common.statusFilter.all") },
          { value: "active", label: t("common.statusFilter.active") },
          { value: "inactive", label: t("common.statusFilter.inactive") },
        ],
      },
    ],
    [filterLoaders, tiposSedeForm, t]
  );

  const tiposSedeById = useMemo(
    () => new Map(tiposSedeItems.map((tipo) => [Number(tipo.id), tipo])),
    [tiposSedeItems]
  );

  const normalizedSedes = useMemo(
    () =>
      sedes.map((sede) => {
        const tipoSedeId = Number(sede.tipoSedeId ?? sede.tipoSede?.id ?? 0);
        return {
          ...sede,
          municipioId: Number(sede.municipioId ?? sede.municipio?.id ?? 0) || "",
          deptoId: Number(sede.departamentoId ?? sede.deptoId ?? sede.departamento?.id ?? 0) || "",
          paisId: Number(sede.paisId ?? sede.pais?.id ?? 0) || "",
          grupoId: Number(sede.grupoId ?? sede.grupo?.id ?? 0) || "",
          tipoSedeId: tipoSedeId || "",
          estadoId: Number(sede.estadoId ?? sede.estado?.id ?? 0),
          tipoSedeNombre: sede.tipoSedeNombre ?? tiposSedeById.get(tipoSedeId)?.nombre ?? "",
          ubicacion: [sede.municipioNombre, sede.departamentoNombre].filter(Boolean).join(", "),
        };
      }),
    [sedes, tiposSedeById]
  );

  const filteredSedes = useMemo(
    () =>
      normalizedSedes.filter((sede) => {
        if (filters.paisId && Number(sede.paisId) !== Number(filters.paisId)) return false;
        if (filters.deptoId && Number(sede.deptoId) !== Number(filters.deptoId)) return false;
        if (filters.municipioId && Number(sede.municipioId) !== Number(filters.municipioId)) return false;
        if (filters.tipoSedeId && Number(sede.tipoSedeId) !== Number(filters.tipoSedeId)) return false;
        if (filters.estado === "active" && sede.estadoId !== ESTADO_ACTIVO) return false;
        if (filters.estado === "inactive" && sede.estadoId === ESTADO_ACTIVO) return false;
        return true;
      }),
    [filters, normalizedSedes]
  );

  const activeFiltersCount = ["paisId", "deptoId", "municipioId", "tipoSedeId", "estado"].filter(
    (key) => Boolean(filters[key])
  ).length;
  const hasActiveFilters = activeFiltersCount > 0;

  const loadCatalogs = async () => {
    const catalogRequests = [
      {
        label: t("sede.catalogs.group"),
        request: axios.get("/v1/items/grupo/0", headers),
        apply: setGruposItems,
      },
      {
        label: t("sede.catalogs.type"),
        request: axios.get("/v1/items/tipo_sede/0", headers),
        apply: setTiposSedeItems,
      },
    ];

    const results = await Promise.allSettled(catalogRequests.map((catalog) => catalog.request));
    const failedCatalogs = [];

    results.forEach((result, index) => {
      const catalog = catalogRequests[index];
      if (result.status === "fulfilled") {
        catalog.apply(asItemsArray(result.value.data).map(asNamedItem));
        return;
      }
      catalog.apply([]);
      failedCatalogs.push(catalog.label);
    });

    if (failedCatalogs.length > 0) {
      setMessage({
        open: true,
        severity: "warning",
        text: t("sede.messages.catalogLoadWarning", { catalogs: failedCatalogs.join(", ") }),
      });
    }
  };

  const reloadData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const response = await axios.get("/v1/sede", { ...headers, params: { page: 0, size: 2000 } });
      const list = unwrapPage(response.data);
      setSedes(list);
      setSelectedRow((current) =>
        current ? list.find((row) => Number(row.id) === Number(current.id)) ?? null : null
      );
    } catch (error) {
      setLoadError(true);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "sede.messages.loadError") });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogs();
    reloadData();
  }, []);

  useEffect(() => {
    if (selectedRow && !filteredSedes.some((row) => Number(row.id) === Number(selectedRow.id))) {
      setSelectedRow(null);
    }
  }, [filteredSedes, selectedRow]);

  const selected = useMemo(
    () => (selectedRow ? normalizedSedes.find((row) => Number(row.id) === Number(selectedRow.id)) ?? null : null),
    [normalizedSedes, selectedRow]
  );
  const isActive = selected?.estadoId === ESTADO_ACTIVO;

  const handleConfirmToggle = async () => {
    if (!selected) return;
    setToggling(true);
    try {
      const { data: detalle } = await axios.get(`/v1/sede/${selected.id}`, headers);
      await axios.put(
        `/v1/sede/${selected.id}`,
        { ...detalle, estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO },
        headers
      );
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "sede.messages.inactivated" : "sede.messages.activated", { name: selected.nombre }),
      });
      setConfirmOpen(false);
      await reloadData();
    } catch (error) {
      setConfirmOpen(false);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "sede.messages.saveError") });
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

  const breadcrumbs = [
    { labelKey: "sede.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "sede.breadcrumbs.locations" },
    { labelKey: "sede.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="sede.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        onFilters={() => setOpenFilters(true)}
        onClearFilters={handleFiltersClear}
        hasActiveFilters={hasActiveFilters}
        onColumns={(event) => setColumnsAnchor(event.currentTarget)}
        extraActions={
          <Button
            variant="outlined"
            startIcon={<SellOutlinedIcon />}
            onClick={() => navigate(`/${dashboardSection}/tipo_sede`)}
          >
            {t("sede.actions.tiposSede")}
          </Button>
        }
        onAdd={() => {
          setFormMode("create");
          setFormOpen(true);
        }}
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
          add: t("sede.actions.add"),
          filters: hasActiveFilters
            ? `${t("common.actions.filters")} (${activeFiltersCount})`
            : t("common.actions.filters"),
        }}
      />

      <SedeGrid
        sedes={filteredSedes}
        selectedRow={selected}
        setSelectedRow={setSelectedRow}
        loading={loading}
        totalRows={sedes.length}
        loadError={loadError}
        hasActiveFilters={hasActiveFilters}
        onRetry={reloadData}
        onAdd={() => {
          setFormMode("create");
          setFormOpen(true);
        }}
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

      <SedeForm
        open={formOpen}
        setOpen={setFormOpen}
        formMode={formMode}
        selectedRow={formMode === "edit" ? selected : null}
        reloadData={reloadData}
        setMessage={setMessage}
        grupos={gruposForm}
        tiposSede={tiposSedeForm}
        authHeaders={headers}
      />

      <ConfirmDialog
        open={confirmOpen && Boolean(selected)}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "sede.confirm.inactivate.title" : "sede.confirm.activate.title", {
          name: selected?.nombre ?? "",
        })}
        description={t(isActive ? "sede.confirm.inactivate.description" : "sede.confirm.activate.description")}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <CrudFilterModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        titleKey="sede.filters.title"
        descriptionKey="sede.filters.description"
        sections={FILTER_SECTIONS}
        fields={fieldsSede}
        values={filters}
        onApply={(draft) => {
          setFilters(draft);
          setOpenFilters(false);
        }}
      />
    </Box>
  );
}
