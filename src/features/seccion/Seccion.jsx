/*=============================================================================
 Nombre del archivo : Seccion.jsx
 Descripcion        : Modulo principal para la gestion de secciones.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/seccion.    |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño según SPEC-FE-seccion con los        |
 |            |         |                      | componentes del design system.                |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de secciones.
 * @module Seccion
 */
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Button } from "@mui/material";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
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
import { resolveErrorText } from "@/components/utils/apiErrors";
import SeccionForm from "./SeccionForm.jsx";
import SeccionGrid from "./SeccionGrid.jsx";

const ESTADO_ACTIVO = 1;
const ESTADO_INACTIVO = 2;
const PAGE_SIZE = 2000;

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
    labelKey: "seccion.filters.sections.location",
    helperKey: "seccion.filters.helpers.location",
    helperOnTop: true,
  },
  {
    id: "geography",
    labelKey: "seccion.filters.sections.geography",
    helperKey: "seccion.filters.helpers.geography",
    collapsible: true,
    columns: 3,
  },
  { id: "status", labelKey: "seccion.filters.sections.status" },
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
 * Pantalla de secciones: lista con filtros en modal, formulario de creación y
 * edición, inactivación o activación y acceso a subsecciones.
 * @returns {JSX.Element}
 */
export default function Seccion() {
  const { t } = useTranslation();
  const { dashboardSection } = useParams();
  const navigate = useNavigate();
  const [secciones, setSecciones] = useState([]);
  const [espacios, setEspacios] = useState([]);
  const [bloques, setBloques] = useState([]);
  const [sedes, setSedes] = useState([]);
  const [tiposBloque, setTiposBloque] = useState([]);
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
  const bloquesConTipo = useMemo(() => {
    const tipos = new Map(tiposBloque.map((tipo) => [Number(tipo.id), tipo.nombre]));
    return bloques.map((bloque) => ({ ...bloque, tipoNombre: tipos.get(Number(bloque.tipoBloqueId)) ?? "" }));
  }, [bloques, tiposBloque]);
  const espaciosConTipo = useMemo(() => {
    const tipos = new Map(tiposEspacio.map((tipo) => [Number(tipo.id), tipo.nombre]));
    return espacios.map((espacio) => ({ ...espacio, tipoNombre: tipos.get(Number(espacio.tipoEspacioId)) ?? "" }));
  }, [espacios, tiposEspacio]);
  const bloquesById = useMemo(
    () => new Map(bloquesConTipo.map((bloque) => [Number(bloque.id), bloque])),
    [bloquesConTipo]
  );
  const espaciosById = useMemo(
    () => new Map(espaciosConTipo.map((espacio) => [Number(espacio.id), espacio])),
    [espaciosConTipo]
  );

  const loadCatalogs = async () => {
    const params = { page: 0, size: PAGE_SIZE };
    const [sedesRes, bloquesRes, espaciosRes, tiposBloqueRes, tiposEspacioRes] = await Promise.allSettled([
      axios.get("/v1/sede", { ...headers, params }),
      axios.get("/v1/bloque", { ...headers, params }),
      axios.get("/v1/espacio", { ...headers, params }),
      axios.get("/v1/tipo_bloque", headers),
      axios.get("/v1/tipo_espacio", headers),
    ]);
    setSedes(sedesRes.status === "fulfilled" ? unwrapPage(sedesRes.value.data) : []);
    setBloques(bloquesRes.status === "fulfilled" ? unwrapPage(bloquesRes.value.data) : []);
    setEspacios(espaciosRes.status === "fulfilled" ? unwrapPage(espaciosRes.value.data) : []);
    setTiposBloque(tiposBloqueRes.status === "fulfilled" ? unwrapPage(tiposBloqueRes.value.data) : []);
    setTiposEspacio(tiposEspacioRes.status === "fulfilled" ? unwrapPage(tiposEspacioRes.value.data) : []);
    if ([sedesRes, bloquesRes, espaciosRes].some((result) => result.status === "rejected")) {
      setMessage({ open: true, severity: "warning", text: t("seccion.messages.catalogLoadWarning") });
    }
  };

  const reloadData = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await axios.get("/v1/seccion", { ...headers, params: { page: 0, size: PAGE_SIZE } });
      const list = unwrapPage(data);
      setSecciones(list);
      setSelectedRow((current) =>
        current ? list.find((row) => Number(row.id) === Number(current.id)) ?? null : null
      );
    } catch (error) {
      setLoadError(true);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "seccion.messages.loadError") });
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
      secciones.map((seccion) => {
        const espacio = espaciosById.get(Number(seccion.espacioId));
        const bloque = espacio ? bloquesById.get(Number(espacio.bloqueId)) : null;
        const sede = bloque ? sedesById.get(Number(bloque.sedeId)) : null;
        return {
          ...seccion,
          estadoId: Number(seccion.estadoId),
          bloqueId: bloque ? Number(bloque.id) : "",
          sedeId: sede ? Number(sede.id) : "",
          espacioNombre: espacio?.nombre ?? "",
          espacioDetalle: [bloque?.nombre, sede?.nombre].filter(Boolean).join(" · "),
        };
      }),
    [secciones, espaciosById, bloquesById, sedesById]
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

  const fieldsSeccion = useMemo(
    () => [
      {
        name: "sedeId",
        section: "location",
        labelKey: "seccion.filters.headquarters",
        allLabelKey: "seccion.filters.allSedes",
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
        labelKey: "seccion.filters.block",
        allLabelKey: "seccion.filters.allBloques",
        icon: <ApartmentOutlinedIcon />,
        helper: (values) => {
          const bloque = bloquesById.get(Number(values.bloqueId));
          return bloque ? [bloque.tipoNombre, sedesById.get(Number(bloque.sedeId))?.nombre].filter(Boolean).join(" · ") : "";
        },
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
        labelKey: "seccion.filters.space",
        allLabelKey: "seccion.filters.allEspacios",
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
        labelKey: "seccion.filters.country",
        getOptions: filterLoaders.getPaises,
        clearChildren: ["deptoId", "municipioId", "sedeId", "bloqueId", "espacioId"],
      },
      {
        name: "deptoId",
        section: "geography",
        labelKey: "seccion.filters.department",
        getOptions: filterLoaders.getDepartamentos,
        disabled: (values) => !values.paisId,
        clearChildren: ["municipioId", "sedeId", "bloqueId", "espacioId"],
      },
      {
        name: "municipioId",
        section: "geography",
        labelKey: "seccion.filters.municipality",
        getOptions: filterLoaders.getMunicipios,
        disabled: (values) => !values.deptoId,
        clearChildren: ["sedeId", "bloqueId", "espacioId"],
      },
      {
        name: "estado",
        section: "status",
        type: "segmented",
        labelKey: "seccion.filters.status",
        options: [
          { value: "", label: t("common.statusFilter.all") },
          { value: "active", label: t("common.statusFilter.active") },
          { value: "inactive", label: t("common.statusFilter.inactive") },
        ],
      },
    ],
    [bloques, bloquesById, espacios, filterLoaders, sedes, sedesById, t]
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
      const { data: detalle } = await axios.get(`/v1/seccion/${selected.id}`, headers);
      await axios.put(
        `/v1/seccion/${selected.id}`,
        { ...detalle, estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO },
        headers
      );
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "seccion.messages.inactivated" : "seccion.messages.activated", { name: selected.nombre }),
      });
      setConfirmOpen(false);
      await reloadData();
    } catch (error) {
      setConfirmOpen(false);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "seccion.messages.saveError") });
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
    { labelKey: "seccion.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "seccion.breadcrumbs.locations" },
    { labelKey: "seccion.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="seccion.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        onFilters={() => setOpenFilters(true)}
        onClearFilters={handleFiltersClear}
        hasActiveFilters={hasActiveFilters}
        extraActions={
          <Button
            variant="outlined"
            startIcon={<GridViewOutlinedIcon />}
            onClick={() => navigate(`/${dashboardSection}/subseccion`)}
          >
            {t("seccion.actions.subsecciones")}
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

      <SeccionGrid
        secciones={filteredRows}
        selectedRow={selected}
        setSelectedRow={setSelectedRow}
        loading={loading}
        totalRows={secciones.length}
        loadError={loadError}
        hasActiveFilters={hasActiveFilters}
        onRetry={reloadData}
        onAdd={openCreate}
        onClearFilters={handleFiltersClear}
      />

      <SeccionForm
        open={formOpen}
        setOpen={setFormOpen}
        formMode={formMode}
        selectedRow={formMode === "edit" ? selected : null}
        initialFilters={filters}
        sedes={sedes}
        bloques={bloquesConTipo}
        espacios={espaciosConTipo}
        reloadData={reloadData}
        setMessage={setMessage}
        authHeaders={headers}
      />

      <ConfirmDialog
        open={confirmOpen && Boolean(selected)}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "seccion.confirm.inactivate.title" : "seccion.confirm.activate.title", {
          name: selected?.nombre ?? "",
        })}
        description={t(isActive ? "seccion.confirm.inactivate.description" : "seccion.confirm.activate.description")}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <CrudFilterModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        titleKey="seccion.filters.title"
        descriptionKey="seccion.filters.description"
        sections={FILTER_SECTIONS}
        fields={fieldsSeccion}
        values={filters}
        onApply={(draft) => {
          setFilters(draft);
          setOpenFilters(false);
        }}
      />
    </Box>
  );
}
