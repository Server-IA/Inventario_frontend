/*=============================================================================
 Nombre del archivo : Estado.jsx
 Descripcion        : Contenedor principal del modulo de estado.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/estado.     |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect, useCallback } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import EstadoForm from "./EstadoForm.jsx";
import EstadoGrid from "./EstadoGrid.jsx";
import GridActionBar from "@/components/common/GridActionBar";
import SectionHeader from "@/components/common/SectionHeader";

export default function Estado() {
  const [selectedRow, setSelectedRow] = useState(null);
  const [message, setMessage] = useState({
    open: false,
    severity: "success",
    text: "",
  });

  const [rows, setRows] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [categorias, setCategorias] = useState([]);

  const reloadData = useCallback(async () => {
    try {
      const res = await axios.get("/v1/estado", {
        params: { page: 0, size: 1000 },
      });

      const data = res?.data ?? [];
      const list = Array.isArray(data) ? data : data.content ?? [];
      setRows(list);
    } catch (error) {
      console.error(error);
      setMessage({
        open: true,
        severity: "error",
        text: "Error al cargar estados",
      });
    }
  }, []);

  const loadCategorias = useCallback(async () => {
    try {
      const res = await axios.get("/v1/categoria-estado");
      const data = res?.data ?? [];
      const list = Array.isArray(data) ? data : data.content ?? [];
      setCategorias(list);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    reloadData();
    loadCategorias();
  }, [reloadData, loadCategorias]);

  const handleOpenCreate = () => {
    setSelectedRow(null);
    setFormOpen(true);
  };

  const handleOpenUpdate = () => {
    if (!selectedRow?.id) {
      setMessage({
        open: true,
        severity: "warning",
        text: "Selecciona un registro",
      });
      return;
    }
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedRow?.id) {
      setMessage({
        open: true,
        severity: "warning",
        text: "Selecciona un registro para eliminar",
      });
      return;
    }

    if (!window.confirm(`¿Eliminar "${selectedRow.nombre}"?`)) return;

    try {
      await axios.delete(`/v1/estado/${selectedRow.id}`);
      setMessage({
        open: true,
        severity: "success",
        text: "Eliminado",
      });
      setSelectedRow(null);
      reloadData();
    } catch {
      setMessage({
        open: true,
        severity: "error",
        text: "No se pudo eliminar",
      });
    }
  };

  return (
    <div>
      <SectionHeader title="Estado" />

      <MessageSnackBar message={message} setMessage={setMessage} />

      <GridActionBar
        onAdd={handleOpenCreate}
        onUpdate={handleOpenUpdate}
        onDelete={handleDelete}
        canUpdate={Boolean(selectedRow?.id)}
        canDelete={Boolean(selectedRow?.id)}
      />

      <EstadoForm
        open={formOpen}
        setOpen={setFormOpen}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
        categorias={categorias}
      />

      <EstadoGrid
        rows={rows}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </div>
  );
}
