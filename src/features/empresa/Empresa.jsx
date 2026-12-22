/*=============================================================================
 Nombre del archivo : Empresa.jsx
 Descripcion        : Modulo principal para la gestion de empresas.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-08-16 | 0.5.0   | Jeisson Sanchez      | HU-043.1 Registrar empresa                    |
 | 2026-08-16 | 0.5.1   | Jeisson Sanchez      | HU-043.3 Detalle empresa                      |
 | 2026-08-16 | 0.5.2   | Jeisson Sanchez      | HU-043.4 Actualizar empresa                   |
 | 2026-08-16 | 0.5.3   | Jeisson Sanchez      | HU-043.5 Activar/Inactivar                    |
 | 2026-08-25 | 0.4.0   | Jeisson Sanchez      | Ajustes de UX segun QA                        |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño según SPEC-FE-empresa con los        |
 |            |         |                      | componentes del design system.                |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de empresas.
 * @module Empresa
 */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Button } from "@mui/material";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import { useTranslation } from "react-i18next";

import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import CrudFilterModal from "@/components/common/CrudFilterModal";
import GridActionBar from "@/components/common/GridActionBar";
import SectionHeader from "@/components/common/SectionHeader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { resolveErrorText } from "@/components/utils/apiErrors";
import EmpresaForm from "./EmpresaForm.jsx";
import EmpresaGrid from "./EmpresaGrid.jsx";
import EmpresaDetailDialog from "./EmpresaDetailDialog.jsx";

const ESTADO_ACTIVO = 1;
const ESTADO_INACTIVO = 2;
const DEFAULT_PAGE_SIZE = 10;

const EMPTY_FILTERS = {
  tipoIdentificacionId: "",
  identificacion: "",
  nombre: "",
  correo: "",
  estado: "",
};

const FILTER_SECTIONS = [
  { id: "data", columns: 2 },
  { id: "status", labelKey: "empresa.filters.status" },
];

/**
 * Convierte los filtros de la pantalla en los parámetros del listado.
 * @param {Object} filters Filtros aplicados.
 * @returns {Object}
 */
const toQueryParams = (filters) => {
  const params = {};
  ["tipoIdentificacionId", "identificacion", "nombre", "correo"].forEach((key) => {
    const value = typeof filters[key] === "string" ? filters[key].trim() : filters[key];
    if (value) params[key] = value;
  });
  if (filters.estado === "active") params.estadoId = ESTADO_ACTIVO;
  if (filters.estado === "inactive") params.estadoId = ESTADO_INACTIVO;
  return params;
};

/**
 * Pantalla de empresas: lista paginada en el servidor, filtros en modal, detalle,
 * formulario de registro y edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function Empresa() {
  const { t } = useTranslation();
  const { dashboardSection } = useParams();
  const navigate = useNavigate();
  const [empresas, setEmpresas] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: DEFAULT_PAGE_SIZE });
  const [personas, setPersonas] = useState([]);
  const [tiposIdentificacion, setTiposIdentificacion] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [openFilters, setOpenFilters] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });

  const loadCatalogs = async () => {
    const [personasRes, tiposRes] = await Promise.allSettled([
      axios.get("/v1/persona", { params: { page: 0, size: 500 } }),
      axios.get("/v1/tipo_identificacion"),
    ]);
    const unwrap = (data) => (Array.isArray(data) ? data : data?.content ?? []);
    setPersonas(personasRes.status === "fulfilled" ? unwrap(personasRes.value.data) : []);
    setTiposIdentificacion(tiposRes.status === "fulfilled" ? unwrap(tiposRes.value.data) : []);
    if ([personasRes, tiposRes].some((result) => result.status === "rejected")) {
      setMessage({ open: true, severity: "warning", text: t("empresa.messages.catalogLoadWarning") });
    }
  };

  const reloadData = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await axios.get("/v1/empresas", {
        params: {
          page: paginationModel.page,
          size: paginationModel.pageSize,
          sortBy: "nombre,asc",
          ...toQueryParams(filters),
        },
      });
      const list = data?.data ?? [];
      setEmpresas(list);
      setRowCount(data?.header?.totalElements ?? list.length);
      setSelectedRow((current) =>
        current ? list.find((row) => Number(row.id) === Number(current.id)) ?? null : null
      );
    } catch (error) {
      setLoadError(true);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "empresa.messages.loadError") });
    } finally {
      setLoading(false);
    }
  }, [filters, paginationModel, t]);

  useEffect(() => {
    loadCatalogs();
  }, []);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  const rows = useMemo(
    () => empresas.map((empresa) => ({ ...empresa, estadoId: Number(empresa.estadoId) })),
    [empresas]
  );

  const activeFiltersCount = Object.keys(EMPTY_FILTERS).filter((key) => Boolean(filters[key])).length;
  const hasActiveFilters = activeFiltersCount > 0;
  const selected = selectedRow ? rows.find((row) => Number(row.id) === Number(selectedRow.id)) ?? null : null;
  const isActive = selected?.estadoId === ESTADO_ACTIVO;

  const fieldsEmpresa = useMemo(
    () => [
      {
        name: "tipoIdentificacionId",
        section: "data",
        labelKey: "empresa.filters.idType",
        allLabelKey: "empresa.filters.allTypes",
        options: tiposIdentificacion.map((tipo) => ({ value: Number(tipo.id), label: tipo.nombre })),
      },
      {
        name: "identificacion",
        section: "data",
        type: "text",
        labelKey: "empresa.filters.identification",
        placeholderKey: "empresa.filters.placeholders.identification",
      },
      {
        name: "nombre",
        section: "data",
        type: "text",
        labelKey: "empresa.filters.name",
        placeholderKey: "empresa.filters.placeholders.name",
      },
      {
        name: "correo",
        section: "data",
        type: "text",
        labelKey: "empresa.filters.email",
        placeholderKey: "empresa.filters.placeholders.email",
      },
      {
        name: "estado",
        section: "status",
        type: "segmented",
        labelKey: "empresa.filters.status",
        options: [
          { value: "", label: t("common.statusFilter.all") },
          { value: "active", label: t("common.statusFilter.active") },
          { value: "inactive", label: t("common.statusFilter.inactive") },
        ],
      },
    ],
    [t, tiposIdentificacion]
  );

  const applyFilters = (next) => {
    setFilters(next);
    setPaginationModel((current) => ({ ...current, page: 0 }));
  };

  const handleFiltersClear = () => {
    applyFilters(EMPTY_FILTERS);
    setOpenFilters(false);
  };

  const openCreate = () => {
    setFormMode("create");
    setFormOpen(true);
  };

  const openEdit = () => {
    setDetailOpen(false);
    setFormMode("edit");
    setFormOpen(true);
  };

  const openToggle = () => {
    setDetailOpen(false);
    setConfirmOpen(true);
  };

  const handleConfirmToggle = async () => {
    if (!selected) return;
    setToggling(true);
    try {
      await axios.patch(`/v1/empresas/${selected.id}/estado`, { activo: !isActive });
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "empresa.messages.inactivated" : "empresa.messages.activated", { name: selected.nombre }),
      });
      setConfirmOpen(false);
      await reloadData();
    } catch (error) {
      setConfirmOpen(false);
      setMessage({ open: true, severity: "error", text: resolveErrorText(error, t, "empresa.messages.toggleError") });
      if (error?.response?.status === 404) await reloadData();
    } finally {
      setToggling(false);
    }
  };

  const breadcrumbs = [
    { labelKey: "empresa.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "empresa.breadcrumbs.organization" },
    { labelKey: "empresa.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="empresa.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        onFilters={() => setOpenFilters(true)}
        onClearFilters={handleFiltersClear}
        hasActiveFilters={hasActiveFilters}
        extraActions={
          <Button
            variant="outlined"
            startIcon={<AccountTreeOutlinedIcon />}
            onClick={() => navigate(`/${dashboardSection}/grupo`)}
          >
            {t("empresa.actions.grupos")}
          </Button>
        }
        onAdd={openCreate}
        onView={() => setDetailOpen(true)}
        onUpdate={openEdit}
        onToggleState={() => setConfirmOpen(true)}
        canAdd={!loading}
        canView={Boolean(selected) && !loading}
        canUpdate={Boolean(selected) && !loading}
        canToggleState={Boolean(selected) && !loading}
        toggleStateMode={selected && !isActive ? "activate" : "inactivate"}
        labels={{
          filters: hasActiveFilters
            ? `${t("common.actions.filters")} (${activeFiltersCount})`
            : t("common.actions.filters"),
        }}
      />

      <EmpresaGrid
        empresas={rows}
        rowCount={rowCount}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        selectedRow={selected}
        setSelectedRow={setSelectedRow}
        loading={loading}
        loadError={loadError}
        hasActiveFilters={hasActiveFilters}
        onRetry={reloadData}
        onAdd={openCreate}
        onClearFilters={handleFiltersClear}
      />

      <EmpresaDetailDialog
        open={detailOpen && Boolean(selected)}
        empresaId={selected?.id ?? null}
        onClose={() => setDetailOpen(false)}
        onEdit={openEdit}
        onToggleState={openToggle}
      />

      <EmpresaForm
        open={formOpen}
        setOpen={setFormOpen}
        formMode={formMode}
        selectedRow={formMode === "edit" ? selected : null}
        personas={personas}
        tiposIdentificacion={tiposIdentificacion}
        reloadData={reloadData}
        setMessage={setMessage}
      />

      <ConfirmDialog
        open={confirmOpen && Boolean(selected)}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "empresa.confirm.inactivate.title" : "empresa.confirm.activate.title", {
          name: selected?.nombre ?? "",
        })}
        description={t(isActive ? "empresa.confirm.inactivate.description" : "empresa.confirm.activate.description")}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <CrudFilterModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        titleKey="empresa.filters.title"
        descriptionKey="empresa.filters.description"
        sections={FILTER_SECTIONS}
        fields={fieldsEmpresa}
        values={filters}
        onApply={(draft) => {
          applyFilters(draft);
          setOpenFilters(false);
        }}
      />
    </Box>
  );
}
