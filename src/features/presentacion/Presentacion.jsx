/*=============================================================================
 Nombre del archivo : Presentacion.jsx
 Descripcion        : Modulo principal para la gestion de presentaciones.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/presentacion.|
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import PresentacionForm from "./PresentacionForm.jsx";
import PresentacionGrid from "./PresentacionGrid.jsx";

export default function Presentacion() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [presentaciones, setPresentaciones] = useState([]);
  const [formOpen, setFormOpen] = useState(false);

  const reloadData = () => {
    axios.get('/v1/presentacion')
      .then(res => {
        const filas = res.data.map(item => ({
          ...item,
          estadoId: item.estado?.id || item.estadoId
        }));
        setPresentaciones(filas);
      })
      .catch(err => {
        console.error("❌ Error al cargar presentaciones:", err);
        setMessage({
          open: true,
          severity: "error",
          text: "Error al cargar presentaciones"
        });
      });
  };

  useEffect(() => {
    reloadData();
  }, []);

  return (
    <div>
      <h1>Presentaciones</h1>

      <MessageSnackBar message={message} setMessage={setMessage} />

      <PresentacionForm
        open={formOpen}
        setOpen={setFormOpen}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />

      <PresentacionGrid
        rows={presentaciones}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </div>
  );
}
