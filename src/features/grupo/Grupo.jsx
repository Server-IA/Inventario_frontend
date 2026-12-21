/*=============================================================================
 Nombre del archivo : Grupo.jsx
 Descripcion        : Modulo principal para la gestion de grupos.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/grupo.      |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Rediseño según Figma y SPEC-FE-grupo.         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Gestión de grupos.
 * @module Grupo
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
import GrupoGrid from "./GrupoGrid";
import GrupoForm from "./GrupoForm";
import { resolveErrorText } from "@/components/utils/apiErrors";
import { ESTADO_ACTIVO, ESTADO_INACTIVO } from "./grupoUtils";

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
 * Pantalla de grupos: lista con buscador y filtro de estado,
 * formulario de creación y edición, e inactivación o activación.
 * @returns {JSX.Element}
 */
export default function Grupo() {
  const { t } = useTranslation();
  const { dashboardSection } = useParams();
  const [rows, setRows] = useState([]);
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
      const { data } = await axios.get("/v1/grupo");
      const list = Array.isArray(data) ? data : [];
      setRows(list);
      setSelectedRow((current) => (current ? list.find((row) => row.id === current.id) ?? null : null));
    } catch (error) {
      setLoadError(true);
      setMessage({
        open: true,
        severity: "error",
        text: resolveErrorText(error, t, "grupo.empty.loadError"),
      });
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const filteredRows = useMemo(() => {
    const term = normalize(search);
    return rows.filter((row) => {
      if (statusFilter === "active" && row.estadoId !== ESTADO_ACTIVO) return false;
      if (statusFilter === "inactive" && row.estadoId === ESTADO_ACTIVO) return false;
      return !term || normalize(row.nombre).includes(term);
    });
  }, [rows, search, statusFilter]);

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
      await axios.put(`/v1/grupo/${selectedRow.id}`, {
        nombre: selectedRow.nombre,
        descripcion: selectedRow.descripcion ?? null,
        estadoId: isActive ? ESTADO_INACTIVO : ESTADO_ACTIVO,
      });
      setMessage({
        open: true,
        severity: "success",
        text: t(isActive ? "grupo.messages.inactivated" : "grupo.messages.activated", {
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
        text: resolveErrorText(error, t, "grupo.messages.genericError"),
      });
      if (error?.response?.status === 404) await loadRows();
    } finally {
      setToggling(false);
    }
  };

  const breadcrumbs = [
    { labelKey: "grupo.breadcrumbs.section", to: `/${dashboardSection}` },
    { labelKey: "grupo.breadcrumbs.empresas", to: `/${dashboardSection}/empresa` },
    { labelKey: "grupo.breadcrumbs.current" },
  ];

  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="grupo.title" breadcrumbs={breadcrumbs} />

      <GridActionBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t("grupo.search.placeholder")}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onAdd={() => setFormMode("create")}
        onUpdate={() => setFormMode("edit")}
        onToggleState={() => setConfirmOpen(true)}
        canAdd={!loading}
        canUpdate={hasSelection && !loading}
        canToggleState={hasSelection && !loading}
        toggleStateMode={hasSelection && !isActive ? "activate" : "inactivate"}
        labels={{ add: t("grupo.actions.add") }}
      />

      <GrupoGrid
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

      <GrupoForm
        open={Boolean(formMode)}
        mode={formMode ?? "create"}
        grupo={formMode === "edit" ? selectedRow : null}
        onClose={() => setFormMode(null)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={confirmOpen && hasSelection}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmToggle}
        title={t(isActive ? "grupo.confirm.inactivate.title" : "grupo.confirm.activate.title", {
          name: selectedRow?.nombre ?? "",
        })}
        description={t(
          isActive ? "grupo.confirm.inactivate.description" : "grupo.confirm.activate.description"
        )}
        confirmLabel={t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        tone={isActive ? "danger" : "primary"}
        loading={toggling}
      />

      <MessageSnackBar message={message} setMessage={setMessage} />
    </Box>
  );
}
