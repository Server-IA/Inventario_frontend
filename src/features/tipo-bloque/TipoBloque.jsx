/*=============================================================================
 Nombre del archivo : TipoBloque.jsx
 Descripcion        : Contenedor principal del modulo de tipo de bloque.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/tipo-       |
 |            |         |                      | bloque.                                       |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Rediseño según Figma y SPEC-FE-tipo-bloque.   |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de tipos de bloque.
 * @module TipoBloque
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
import TipoBloqueGrid from "./TipoBloqueGrid";
import TipoBloqueForm from "./TipoBloqueForm";
import { resolveErrorText } from "@/components/utils/apiErrors";
import { ESTADO_ACTIVO, ESTADO_INACTIVO, BLOQUES_PAGE_SIZE } from "./tipoBloqueUtils";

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
 * Cuenta cuántos bloques usan cada tipo. El listado de tipos no trae ese dato,
 * así que se calcula con la lista de bloques de la empresa.
 * @returns {Promise<Object|null>} Mapa `tipoBloqueId -> cantidad`, o `null` si no se pudo cargar.
 */
const loadBloqueCounts = async () => {
  try {
    const { data } = await axios.get("/v1/bloque", { params: { page: 0, size: BLOQUES_PAGE_SIZE } });
    const bloques = Array.isArray(data?.content) ? data.content : [];
    return bloques.reduce((acc, bloque) => {
      acc[bloque.tipoBloqueId] = (acc[bloque.tipoBloqueId] ?? 0) + 1;
      return acc;
    }, {});
  } catch {
    return null;
  }
};

/**
 * Pantalla de tipos de bloque: lista con buscador y filtro de estado,
 * formulario de creación y edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function TipoBloque() {
  const { t } = useTranslation();
  const { dashboardSection } = useParams();
  const [rows, setRows] = useState([]);
  const [bloqueCounts, setBloqueCounts] = useState(null);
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
      const { data } = await axios.get("/v1/tipo_bloque");
      const list = Array.isArray(data) ? data : [];
      setRows(list);
      setSelectedRow((current) => (current ? list.find((row) => row.id === current.id) ?? null : null));
      setBloqueCounts(await loadBloqueCounts());
    } catch (error) {
      setLoadError(true);
      setMessage({
        open: true,
        severity: "error",
        text: resolveErrorText(error, t, "tipoBloque.empty.loadError"),
      });
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const rowsWithCount = useMemo(
    () => rows.map((row) => ({ ...row, bloquesCount: bloqueCounts ? bloqueCounts[row.id] ?? 0 : null })),
    [rows, bloqueCounts]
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
      await axios.put(`/v1/tipo_bloque/${selectedRow.id}`, {
        nombre: selectedRow.nombre,
        descripcion: selectedRow.descripcion ?? null,
        estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO,
      });
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "tipoBloque.messages.inactivated" : "tipoBloque.messages.activated", {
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
        text: resolveErrorText(error, t, "tipoBloque.messages.genericError"),
      });
      if (error?.response?.status === 404) await loadRows();
    } finally {
      setToggling(false);
    }
  };

  const breadcrumbs = [
    { labelKey: "tipoBloque.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "tipoBloque.breadcrumbs.bloques", to: `/${dashboardSection}/bloque` },
    { labelKey: "tipoBloque.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="tipoBloque.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("tipoBloque.search.placeholder")}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onAdd={() => setFormMode("create")}
        onUpdate={() => setFormMode("edit")}
        onToggleState={() => setConfirmOpen(true)}
        canAdd={!loading}
        canUpdate={hasSelection && !loading}
        canToggleState={hasSelection && !loading}
        toggleStateMode={hasSelection && !isActive ? "activate" : "inactivate"}
        labels={{ add: t("tipoBloque.actions.add") }}
      />

      <TipoBloqueGrid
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

      <TipoBloqueForm
        open={Boolean(formMode)}
        mode={formMode ?? "create"}
        tipoBloque={formMode === "edit" ? selectedRow : null}
        onClose={() => setFormMode(null)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={confirmOpen && hasSelection}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "tipoBloque.confirm.inactivate.title" : "tipoBloque.confirm.activate.title", {
          name: selectedRow?.nombre ?? "",
        })}
        description={t(
          isActive ? "tipoBloque.confirm.inactivate.description" : "tipoBloque.confirm.activate.description"
        )}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />
    </Box>
  );
}
