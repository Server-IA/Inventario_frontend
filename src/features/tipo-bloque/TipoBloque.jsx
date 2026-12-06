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
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import TipoBloqueForm from "./TipoBloqueForm";
import TipoBloqueGrid from "./TipoBloqueGrid";

export default function TipoBloque() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [tipobloques, settipobloques] = useState([]);


  const reloadData = () => {
    axios.get("/v1/tipo_bloque")
      .then((res) => {
        const datosConId = res.data.map((g) => ({
          ...g,
          id: g.id,
          estadoId: g.estadoId
        }));
        settipobloques(datosConId);
      })
      .catch((err) => {
        console.error("❌ Error al cargar tipobloques:", err);
        setMessage({
          open: true,
          severity: "error",
          text: "Error al cargar tipobloques",
        });
      });
  };

  useEffect(() => {
    reloadData();
  }, []);

  return (
    <div>
      <h1>Gestión de tipobloques</h1>

      {/* Notificación Snackbar */}
      <MessageSnackBar message={message} setMessage={setMessage} />

      {/* Formulario de creación/edición */}
      <TipoBloqueForm
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />

      {/* Tabla de visualización */}
      <TipoBloqueGrid
       tiposBloque={tipobloques}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </div>
  );
}
