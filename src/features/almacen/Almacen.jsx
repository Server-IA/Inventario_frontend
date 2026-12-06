/*=============================================================================
 Nombre del archivo : Almacen.jsx
 Descripcion        : Contenedor principal del modulo de almacen.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/almacen.    |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useEffect, useMemo, useState } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import AlmacenForm from "./AlmacenForm";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import SectionHeader from "@/components/common/SectionHeader";
import GridActionBar from "@/components/common/GridActionBar";
import AppDataGrid from "@/components/common/AppDataGrid";

// Modal genérico de filtros + loaders
import CrudFilterModal from "@/components/common/CrudFilterModal";
import { makeLoaders, unwrap as unwrapPage } from "@/components/common/filtersLoaders";

export default function Almacen() {
  const { t } = useTranslation();
  // ===========================
  // ESTADO Y CONFIGURACIÓN
  // ===========================
  
  // Filtros (vía modal) - Para Almacén: País → Depto → Municipio → Sede → Bloque → Espacio
  const [filters, setFilters] = useState({
    paisId: "", deptoId: "", municipioId: "", sedeId: "", bloqueId: "", espacioId: ""
  });
  const [openFilters, setOpenFilters] = useState(false);

  // Catálogos "items" (única fuente de nombres)
  const [espaciosItems, setEspaciosItems] = useState([]); // [{id, name}] - para normalización

  // Datos principales
  const [almacenes, setAlmacenes] = useState([]);

  // UI CRUD
  const [selectedRow, setSelectedRow] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });

  // ===========================
  // CONFIGURACIÓN Y HELPERS
  // ===========================
  
  // Auth / headers
  const token = localStorage.getItem("token");
  const empresaId = localStorage.getItem("empresaId"); // opcional si filtras sedes por empresa
  const headers = { headers: { Authorization: `Bearer ${token}` } };

  // Loaders del modal (usan /v1) con empresaId
  const { getPaises, getDepartamentos, getMunicipios, getSedes, getBloques, getEspacios } = makeLoaders(headers, { empresaId });

  // Campos del modal para Almacén (cadena completa)
  const fieldsAlmacen = [
    { name: "paisId", labelKey: "almacen.filters.country", getOptions: getPaises, clearChildren: ["deptoId", "municipioId", "sedeId", "bloqueId", "espacioId"] },
    { name: "deptoId", labelKey: "almacen.filters.department", getOptions: getDepartamentos, dependsOn: ["paisId"], disabled: (v) => !v.paisId, clearChildren: ["municipioId", "sedeId", "bloqueId", "espacioId"] },
    { name: "municipioId", labelKey: "almacen.filters.municipality", getOptions: getMunicipios, dependsOn: ["deptoId"], disabled: (v) => !v.deptoId, clearChildren: ["sedeId", "bloqueId", "espacioId"] },
    { name: "sedeId", labelKey: "almacen.filters.headquarters", getOptions: getSedes, dependsOn: ["municipioId"], disabled: (v) => !v.municipioId, clearChildren: ["bloqueId", "espacioId"] },
    { name: "bloqueId", labelKey: "almacen.filters.block", getOptions: getBloques, dependsOn: ["sedeId"], disabled: (v) => !v.sedeId, clearChildren: ["espacioId"] },
    { name: "espacioId", labelKey: "almacen.filters.space", getOptions: getEspacios, dependsOn: ["bloqueId"], disabled: (v) => !v.bloqueId },
  ];

  // ===========================
  // EFECTOS - CARGA DE DATOS
  // ===========================
  
  // Cargar catálogos (items)
  useEffect(() => {
    // Cargar espacios para normalización de nombres
    axios
      .get("/v1/espacio", { ...headers, params: { page: 0, size: 2000 } })
      .then((res) => {
        const lista = Array.isArray(res.data) ? res.data : res.data?.content ?? [];
        const espaciosNormalizados = lista.map(e => ({ id: e.id, name: e.nombre }));
        setEspaciosItems(espaciosNormalizados);
      })
      .catch(() => setEspaciosItems([]));
  }, []);

  // Efectos para recargar almacenes
  useEffect(() => { reloadData(); }, []); // mount
  useEffect(() => { reloadData(); }, [filters.espacioId]); // al aplicar filtro de espacio
  useEffect(() => {
    if (espaciosItems.length) reloadData();
  }, [espaciosItems]);

  // ===========================
  // FUNCIONES DE DATOS
  // ===========================
  
  // Cargar almacenes (CRUD)
  const reloadData = () => {
    const { espacioId } = filters;

    const req = espacioId
      ? axios.get("/v1/almacen", { ...headers, params: { espacioId: Number(espacioId), page: 0, size: 2000 } })
      : axios.get("/v1/almacen", { ...headers, params: { page: 0, size: 2000 } });

    req
      .then((res) => {
        const lista = unwrapPage(res.data);

        // Mapear IDs → nombres usando catálogos "items" y respuesta directa del API
        const normalizadas = lista.map((a) => {
          // Para espacio, usar el catálogo cargado o el objeto anidado
          const espacioId = a.espacioId ?? a.espacio?.id ?? "";
          const espacio = espaciosItems.find(e => Number(e.id) === Number(espacioId));
          const espacioNombre = a.espacio?.nombre || espacio?.name || "";

          return {
            ...a,
            espacioNombre,
          };
        });

        const final = espacioId
          ? normalizadas.filter((a) => Number(a.espacioId) === Number(espacioId))
          : normalizadas;

        setAlmacenes(final);
        setSelectedRow(null);
      })
      .catch(() =>
        setMessage({ open: true, severity: "error", text: t("almacen.messages.loadError") })
      );
  };

  // ===========================
  // HANDLERS DE EVENTOS
  // ===========================
  
  // Acciones CRUD
  const handleDelete = async () => {
    if (!selectedRow) return;
    if (!window.confirm(t("almacen.messages.confirmDelete", { name: selectedRow.nombre }))) return;
    try {
      await axios.delete(`/v1/almacen/${selectedRow.id}`, headers);
      setMessage({ open: true, severity: "success", text: t("almacen.messages.deleteSuccess") });
      setSelectedRow(null);
      reloadData();
    } catch {
      setMessage({ open: true, severity: "error", text: t("almacen.messages.deleteError") });
    }
  };

  // Handlers del modal de filtros
  const handleFiltersChange = ({ name, value }) =>
    setFilters((f) => ({ ...f, [name]: value }));

  const handleFiltersClear = () =>
    setFilters({ paisId: "", deptoId: "", municipioId: "", sedeId: "", bloqueId: "", espacioId: "" });

  const handleFiltersApply = () => {
    setOpenFilters(false);
    reloadData();
  };

  // ===========================
  // RENDER
  // ===========================
  const columns = useMemo(() => ([
    { field: "id", headerKey: "almacen.columns.id", width: 80, type: "number" },
    { field: "nombre", headerKey: "almacen.columns.name", type: "text", width: 200 },
    {
      field: "espacioNombre",
      headerKey: "almacen.columns.space",
      type: "text",
      width: 180,
      valueGetter: (p) =>
        p?.row?.espacioNombre ??
        p?.row?.espacio?.nombre ??
        p?.row?.espacio?.name ??
        "",
    },
    { field: "descripcion", headerKey: "almacen.columns.description", type: "text", flex: 1, minWidth: 240 },
    { field: "direccion", headerKey: "almacen.columns.address", type: "text", width: 220 },
    { field: "geolocalizacion", headerKey: "almacen.columns.geolocation", type: "text", width: 170 },
    { field: "coordenadas", headerKey: "almacen.columns.coordinates", type: "text", width: 170 },
    {
      field: "estadoId",
      headerKey: "almacen.columns.status",
      type: "status",
      width: 120,
      valueGetter: (p) =>
        p?.row?.estado?.name ??
        p?.row?.estado?.nombre ??
        p?.row?.estadoId,
    },
  ]), []);
  return (
    <Box sx={{ p: 2 }}>
      <SectionHeader titleKey="almacen.title" />

      <GridActionBar
        onAdd={() => { setFormMode("create"); setSelectedRow(null); setFormOpen(true); }}
        onUpdate={() => { setFormMode("edit"); setFormOpen(true); }}
        onDelete={handleDelete}
        canUpdate={Boolean(selectedRow)}
        canDelete={Boolean(selectedRow)}
        onFilters={() => setOpenFilters(true)}
        onClearFilters={handleFiltersClear}
        hasActiveFilters={Boolean(filters.paisId || filters.deptoId || filters.municipioId || filters.sedeId || filters.bloqueId || filters.espacioId)}
      />

      <AppDataGrid
        rows={almacenes}
        columns={columns}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        quickFilter={false}
        containerSx={{ borderRadius: 4 }}
        onEscape={() => setFormOpen(false)}
      />

      {/* Formulario modal */}
      <AlmacenForm
        open={formOpen}
        setOpen={setFormOpen}
        formMode={formMode}
        selectedRow={selectedRow}
        reloadData={reloadData}
        setMessage={setMessage}
        espacioId={filters.espacioId || ""}     // si hay filtro se precarga; si no, el form muestra select de espacio
        authHeaders={headers}
      />

      {/* Componentes auxiliares */}
      <MessageSnackBar message={message} setMessage={setMessage} />

      {/* Modal de filtros */}
      <CrudFilterModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        titleKey="almacen.filters.title"
        fields={fieldsAlmacen}
        values={filters}
        onChange={handleFiltersChange}
        onClear={handleFiltersClear}
        onApply={handleFiltersApply}
      />
    </Box>
  );
}
