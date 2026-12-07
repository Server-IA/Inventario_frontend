/*=============================================================================
 Nombre del archivo : TipoProduccion.jsx
 Descripcion        : Contenedor principal del modulo de tipo de produccion.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/tipo-       |
 |            |         |                      | produccion.                                   |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import TipoProduccionForm from "./TipoProduccionForm";
import TipoProduccionGrid from "./TipoProduccionGrid";

export default function TipoProduccion() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [tipos, setTipos] = useState([]);
  const [formOpen, setFormOpen] = useState(false);

 const reloadData = () => {
  axios.get("/v1/tipo_produccion", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    }
  })
    .then(res => {
      if (Array.isArray(res.data)) {
        setTipos(res.data);
      } else {
        console.error("❌ Respuesta inesperada:", res.data);
        setMessage({ open: true, severity: "error", text: "Respuesta inválida del servidor." });
      }
    })
    .catch(err => {
      console.error("❌ Error al cargar tipos de producción:", err);
      setMessage({
        open: true,
        severity: "error",
        text: "Error al cargar tipos de producción"
      });
    });
};

useEffect(() => {
  reloadData();
}, []);


  return (
    <div>
      <h1>Gestión de Tipo de Producción</h1>

      <MessageSnackBar message={message} setMessage={setMessage} />

      <TipoProduccionForm
        open={formOpen}
        setOpen={setFormOpen}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />

      <TipoProduccionGrid
        rows={tipos}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </div>
  );
}
