/*=============================================================================
 Nombre del archivo : Espacio.jsx
 Descripcion        : Modulo principal para la gestion de espacios.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/espacio.    |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño según Figma y SPEC-FE-espacio.       |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de espacios.
 * @module Espacio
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
import { resolveErrorText } from "@/components/utils/apiErrors";
import EspacioForm from "./EspacioForm.jsx";
import EspacioGrid from "./EspacioGrid.jsx";

const ESTADO_ACTIVO = 1;
const ESTADO_INACTIVO = 2;
const PAGE_SIZE = 2000;

const EMPTY_FILTERS = {
  sedeId: "",
  bloqueId: "",
  paisId: "",
  deptoId: "",
  municipioId: "",
  tipoEspacioId: "",
  estado: "",
};

const FILTER_SECTIONS = [
  { id: "location", labelKey: "espacio.filters.sections.location", helperKey: "espacio.filters.helpers.location" },
  {
    id: "geography",
    labelKey: "espacio.filters.sections.geography",
    helperKey: "espacio.filters.helpers.geography",
    collapsible: true,
    columns: 3,
  },
  { id: "classification", labelKey: "espacio.filters.sections.classification", columns: 2 },
];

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
 * Pantalla de espacios: lista con filtros en modal, formulario de creación y
 * edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function Espacio() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { dashboardSection } = useParams();
  const [espacios, setEspacios] = useState([]);
  const [bloques, setBloques] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [tiposEspacio, setTiposEspacio] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [openFilters, setOpenFilters] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });

  const token = localStorage.getItem("token");
  const headers = useMemo(() => ({ headers: { Authorization: `Bearer ${token}` } }), [token]);
  const filterLoaders = useMemo(() => makeLoaders(headers), [headers]);

  const sedesById = useMemo(() => new Map(sedes.map((sede) => [Number(sede.id), sede])), [sedes]);
  const bloquesById = useMemo(() => new Map(bloques.map((bloque) => [Number(bloque.id), bloque])), [bloques]);
  const tiposById = useMemo(() => new Map(tiposEspacio.map((tipo) => [Number(tipo.id), tipo])), [tiposEspacio]);

  const loadCatalogs = async () => {
    const [sedesRes, bloquesRes, tiposRes] = await Promise.allSettled([
      axios.get("/v1/sede", { ...headers, params: { page: 0, size: PAGE_SIZE } }),
      axios.get("/v1/bloque", { ...headers, params: { page: 0, size: PAGE_SIZE } }),
      axios.get("/v1/tipo_espacio", headers),
    ]);
    setSedes(sedesRes.status === "fulfilled" ? unwrapPage(sedesRes.value.data) : []);
    setBloques(bloquesRes.status === "fulfilled" ? unwrapPage(bloquesRes.value.data) : []);
    setTiposEspacio(tiposRes.status === "fulfilled" && Array.isArray(tiposRes.value.data) ? tiposRes.value.data : []);
    if ([sedesRes, bloquesRes, tiposRes].some((result) => result.status === "rejected")) {
      setMessage({ open: true, severity: "warning", text: t("espacio.messages.catalogLoadWarning") });
    }
  };

  const reloadData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await axios.get("/v1/espacio", { ...headers, params: { page: 0, size: PAGE_SIZE } });
      const list = unwrapPage(data);
      setEspacios(list);
      setSelectedRow((current) =>
        current ? list.find((row) => Number(row.id) === Number(current.id)) ?? null : null
      );
    } catch (error) {
      setLoadError(true);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "espacio.messages.loadError") });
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
      espacios.map((espacio) => {
        const bloque = bloquesById.get(Number(espacio.bloqueId));
        const sede = bloque ? sedesById.get(Number(bloque.sedeId)) : null;
        return {
          ...espacio,
          estadoId: Number(espacio.estadoId),
          sedeId: bloque ? Number(bloque.sedeId) : "",
          bloqueNombre: bloque?.nombre ?? "",
          sedeNombre: sede?.nombre ?? "",
          tipoEspacioNombre: tiposById.get(Number(espacio.tipoEspacioId))?.nombre ?? "",
        };
      }),
    [espacios, bloquesById, sedesById, tiposById]
  );

  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        if (filters.sedeId && Number(row.sedeId) !== Number(filters.sedeId)) return false;
        if (filters.bloqueId && Number(row.bloqueId) !== Number(filters.bloqueId)) return false;
        if (filters.tipoEspacioId && Number(row.tipoEspacioId) !== Number(filters.tipoEspacioId)) return false;
        if (!sedeMatchesGeography(sedesById.get(Number(row.sedeId)), filters)) return false;
        if (filters.estado === "active" && row.estadoId !== ESTADO_ACTIVO) return false;
        if (filters.estado === "inactive" && row.estadoId === ESTADO_ACTIVO) return false;
        return true;
      }),
    [filters, rows, sedesById]
  );

  const activeFiltersCount = Object.keys(EMPTY_FILTERS).filter((key) => Boolean(filters[key])).length;
  const hasActiveFilters = activeFiltersCount > 0;

  const fieldsEspacio = useMemo(
    () => [
      {
        name: "sedeId",
        section: "location",
        labelKey: "espacio.filters.sede",
        allLabelKey: "espacio.filters.allSedes",
        clearChildren: ["bloqueId"],
        getOptions: async (values) =>
          sedes
            .filter((sede) => sedeMatchesGeography(sede, values))
            .map((sede) => ({ value: Number(sede.id), label: sede.nombre })),
      },
      {
        name: "bloqueId",
        section: "location",
        labelKey: "espacio.filters.bloque",
        allLabelKey: "espacio.filters.allBloques",
        disabled: (values) => !values.sedeId,
        getOptions: async (values) =>
          bloques
            .filter((bloque) => Number(bloque.sedeId) === Number(values.sedeId))
            .map((bloque) => ({ value: Number(bloque.id), label: bloque.nombre })),
      },
      {
        name: "paisId",
        section: "geography",
        labelKey: "espacio.filters.country",
        getOptions: filterLoaders.getPaises,
        clearChildren: ["deptoId", "municipioId", "sedeId", "bloqueId"],
      },
      {
        name: "deptoId",
        section: "geography",
        labelKey: "espacio.filters.department",
        getOptions: filterLoaders.getDepartamentos,
        disabled: (values) => !values.paisId,
        clearChildren: ["municipioId", "sedeId", "bloqueId"],
      },
      {
        name: "municipioId",
        section: "geography",
        labelKey: "espacio.filters.municipality",
        getOptions: filterLoaders.getMunicipios,
        disabled: (values) => !values.deptoId,
        clearChildren: ["sedeId", "bloqueId"],
      },
      {
        name: "tipoEspacioId",
        section: "classification",
        labelKey: "espacio.filters.type",
        allLabelKey: "espacio.filters.allTypes",
        options: tiposEspacio.map((tipo) => ({ value: Number(tipo.id), label: tipo.nombre })),
      },
      {
        name: "estado",
        section: "classification",
        type: "segmented",
        labelKey: "espacio.filters.status",
        options: [
          { value: "", label: t("common.statusFilter.all") },
          { value: "active", label: t("common.statusFilter.active") },
          { value: "inactive", label: t("common.statusFilter.inactive") },
        ],
      },
    ],
    [bloques, filterLoaders, sedes, tiposEspacio, t]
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
      const { data: detalle } = await axios.get(`/v1/espacio/${selected.id}`, headers);
      await axios.put(
        `/v1/espacio/${selected.id}`,
        { ...detalle, estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO },
        headers
      );
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "espacio.messages.inactivated" : "espacio.messages.activated", { name: selected.nombre }),
      });
      setConfirmOpen(false);
      await reloadData();
    } catch (error) {
      setConfirmOpen(false);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "espacio.messages.saveError") });
      if (error?.response?.status === 404) await reloadData();
    } finally {
      setToggling(false);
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
    { labelKey: "espacio.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "espacio.breadcrumbs.locations" },
    { labelKey: "espacio.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="espacio.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        onFilters={() => setOpenFilters(true)}
        onClearFilters={handleFiltersClear}
        hasActiveFilters={hasActiveFilters}
        extraActions={
          <Button
            variant="outlined"
            startIcon={<SellOutlinedIcon />}
            onClick={() => navigate(`/${dashboardSection}/tipo_espacio`)}
          >
            {t("espacio.actions.tiposEspacio")}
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

      <EspacioGrid
        espacios={filteredRows}
        selectedRow={selected}
        setSelectedRow={setSelectedRow}
        loading={loading}
        totalRows={espacios.length}
        loadError={loadError}
        hasActiveFilters={hasActiveFilters}
        onRetry={reloadData}
        onAdd={openCreate}
        onClearFilters={handleFiltersClear}
      />

      <EspacioForm
        open={formOpen}
        setOpen={setFormOpen}
        formMode={formMode}
        selectedRow={formMode === "edit" ? selected : null}
        initialSedeId={filters.sedeId}
        initialBloqueId={filters.bloqueId}
        sedes={sedes}
        bloques={bloques}
        tiposEspacio={tiposEspacio}
        reloadData={reloadData}
        setMessage={setMessage}
        authHeaders={headers}
      />

      <ConfirmDialog
        open={confirmOpen && Boolean(selected)}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "espacio.confirm.inactivate.title" : "espacio.confirm.activate.title", {
          name: selected?.nombre ?? "",
        })}
        description={t(isActive ? "espacio.confirm.inactivate.description" : "espacio.confirm.activate.description")}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <CrudFilterModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        titleKey="espacio.filters.title"
        descriptionKey="espacio.filters.description"
        sections={FILTER_SECTIONS}
        fields={fieldsEspacio}
        values={filters}
        onApply={(draft) => {
          setFilters(draft);
          setOpenFilters(false);
        }}
      />
    </Box>
  );
}
