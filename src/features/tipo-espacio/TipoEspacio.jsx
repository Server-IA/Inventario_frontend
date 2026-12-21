/*=============================================================================
 Nombre del archivo : TipoEspacio.jsx
 Descripcion        : Contenedor principal del modulo de tipo de espacio.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/tipo-      |
 |            |         |                      | espacio.                                     |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño según Figma y SPEC-FE-tipo-espacio.  |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de tipos de espacio.
 * @module TipoEspacio
 */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import SectionHeader from "@/components/common/SectionHeader";
import GridActionBar from "@/components/common/GridActionBar";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import TipoEspacioGrid from "./TipoEspacioGrid";
import TipoEspacioForm from "./TipoEspacioForm";
import { resolveErrorText } from "@/components/utils/apiErrors";
import { ESTADO_ACTIVO, ESTADO_INACTIVO, ESPACIOS_PAGE_SIZE } from "./tipoEspacioUtils";

/**
 * Quita tildes y mayúsculas para comparar textos en el buscador.
 * @param {string} value Texto a normalizar.
 * @returns {string}
 */
const normalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/**
 * Cuenta cuántos espacios usan cada tipo. El listado de tipos no trae ese dato,
 * así que se calcula con la lista de espacios de la empresa.
 * @returns {Promise<Object|null>} Mapa `tipoEspacioId -> cantidad`, o `null` si no se pudo cargar.
 */
const loadEspacioCounts = async () => {
  try {
    const { data } = await axios.get("/v1/espacio", { params: { page: 0, size: ESPACIOS_PAGE_SIZE } });
    const espacios = Array.isArray(data?.content) ? data.content : [];
    return espacios.reduce((acc, espacio) => {
      acc[espacio.tipoEspacioId] = (acc[espacio.tipoEspacioId] ?? 0) + 1;
      return acc;
    }, {});
  } catch {
    return null;
  }
};

/**
 * Pantalla de tipos de espacio: lista con buscador y filtro de estado,
 * formulario de creación y edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function TipoEspacio() {
  const { t } = useTranslation();
  const { dashboardSection } = useParams();
  const [rows, setRows] = useState([]);
  const [espacioCounts, setEspacioCounts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formMode, setFormMode] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });

  const loadRows = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data } = await axios.get("/v1/tipo_espacio");
      const list = Array.isArray(data) ? data : [];
      setRows(list);
      setSelectedRow((current) => (current ? list.find((row) => row.id === current.id) ?? null : null));
      setEspacioCounts(await loadEspacioCounts());
    } catch (error) {
      setLoadError(true);
      setMessage({
        open: true,
        severity: "error",
        text: resolveErrorText(error, t, "tipoEspacio.empty.loadError"),
      });
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const rowsWithCount = useMemo(
    () => rows.map((row) => ({ ...row, espaciosCount: espacioCounts ? espacioCounts[row.id] ?? 0 : null })),
    [rows, espacioCounts]
  );

  const filteredRows = useMemo(() => {
    const term = normalize(search);
    return rowsWithCount.filter((row) => {
      if (statusFilter === "active" && row.estadoId !== ESTADO_ACTIVO) return false;
      if (statusFilter === "inactive" && row.estadoId === ESTADO_ACTIVO) return false;
      return !term || normalize(row.nombre).includes(term);
    });
  }, [rowsWithCount, search, statusFilter]);

  useEffect(() => {
    if (selectedRow && !filteredRows.some((row) => row.id === selectedRow.id)) {
      setSelectedRow(null);
    }
  }, [filteredRows, selectedRow]);

  const isActive = selectedRow?.estadoId === ESTADO_ACTIVO;
  const hasSelection = Boolean(selectedRow);

  const handleClearSearch = () => {
    setSearch("");
    setStatusFilter("all");
  };

  const handleSaved = async (text) => {
    setFormMode(null);
    setMessage({ open: true, severity: "success", text });
    await loadRows();
  };

  const handleConfirmToggle = async () => {
    if (!selectedRow) return;
    setToggling(true);
    try {
      await axios.put(`/v1/tipo_espacio/${selectedRow.id}`, {
        nombre: selectedRow.nombre,
        descripcion: selectedRow.descripcion ?? null,
        estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO,
      });
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "tipoEspacio.messages.inactivated" : "tipoEspacio.messages.activated", {
          name: selectedRow.nombre,
        }),
      });
      setConfirmOpen(false);
      await loadRows();
    } catch (error) {
      setConfirmOpen(false);
      setMessage({
        open: true,
        severity: "error",
        text: resolveErrorText(error, t, "tipoEspacio.messages.genericError"),
      });
      if (error?.response?.status === 404) await loadRows();
    } finally {
      setToggling(false);
    }
  };

  const breadcrumbs = [
    { labelKey: "tipoEspacio.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "tipoEspacio.breadcrumbs.espacios", to: `/${dashboardSection}/espacio` },
    { labelKey: "tipoEspacio.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="tipoEspacio.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("tipoEspacio.search.placeholder")}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onAdd={() => setFormMode("create")}
        onUpdate={() => setFormMode("edit")}
        onToggleState={() => setConfirmOpen(true)}
        canAdd={!loading}
        canUpdate={hasSelection && !loading}
        canToggleState={hasSelection && !loading}
        toggleStateMode={hasSelection && !isActive ? "activate" : "inactivate"}
        labels={{ add: t("tipoEspacio.actions.add") }}
      />

      <TipoEspacioGrid
        rows={filteredRows}
        loading={loading}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        totalRows={rows.length}
        loadError={loadError}
        search={search}
        onRetry={loadRows}
        onAdd={() => setFormMode("create")}
        onClearSearch={handleClearSearch}
      />

      <TipoEspacioForm
        open={Boolean(formMode)}
        mode={formMode ?? "create"}
        tipoEspacio={formMode === "edit" ? selectedRow : null}
        onClose={() => setFormMode(null)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={confirmOpen && hasSelection}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "tipoEspacio.confirm.inactivate.title" : "tipoEspacio.confirm.activate.title", {
          name: selectedRow?.nombre ?? "",
        })}
        description={t(
          isActive ? "tipoEspacio.confirm.inactivate.description" : "tipoEspacio.confirm.activate.description"
        )}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />
    </Box>
  );
}
