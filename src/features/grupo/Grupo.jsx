/*=============================================================================
 Nombre del archivo : Grupo.jsx
 Descripcion        : Modulo principal para la gestion de grupos.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/grupo.      |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import GrupoForm from "./GrupoForm.jsx";
import GrupoGrid from "./GrupoGrid.jsx";

/**
 * @typedef {Object} GrupoRow
 * @property {number} id - ID del grupo
 * @property {string} nombre - Nombre del grupo
 * @property {string} descripcion - Descripción del grupo
 * @property {number} estadoId - Estado del grupo (1: Activo, 2: Inactivo)
 */

/**
 * Componente principal para la gestión de grupos.
 *
 * @returns {JSX.Element} El módulo de gestión de grupos
 */
export default function Grupo() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [grupos, setGrupos] = useState([]);

  /**
   * Carga los grupos desde la API y actualiza el estado.
   */
  const reloadData = () => {
    axios.get("/v1/grupo")
      .then((res) => {
        const datosConId = res.data.map((g) => ({
          ...g,
          id: g.id,
          estadoId: g.estadoId
        }));
        setGrupos(datosConId);
      })
      .catch((err) => {
        console.error("❌ Error al cargar grupos:", err);
        setMessage({
          open: true,
          severity: "error",
          text: "Error al cargar grupos",
        });
      });
  };

  /**
   * Ejecuta la carga inicial de datos cuando se monta el componente.
   */
  useEffect(() => {
    reloadData();
  }, []);

  return (
    <div>
      <h1>Gestión de Grupos</h1>

      {/* Notificación Snackbar */}
      <MessageSnackBar message={message} setMessage={setMessage} />

      {/* Formulario de creación/edición */}
      <GrupoForm
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />

      {/* Tabla de visualización */}
      <GrupoGrid
        grupos={grupos}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </div>
  );
}
