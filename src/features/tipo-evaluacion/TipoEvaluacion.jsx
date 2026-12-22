/*=============================================================================
 Nombre del archivo : TipoEvaluacion.jsx
 Descripcion        : Contenedor principal del modulo de tipo de evaluacion.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/tipo-       |
 | 2026-12-19 | 0.4.0   | Laura Nossa          | Se retiran imports y variables sin uso.       |
 |            |         |                      | evaluacion.                                   |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import TipoEvaluacionForm from "./TipoEvaluacionForm.jsx";
import TipoEvaluacionGrid from "./TipoEvaluacionGrid.jsx";

export default function TipoEvaluacion() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [TipoEvaluacion, setTipoEvaluacion] = useState([]);
  const [formOpen, setFormOpen] = useState(false);

  const reloadData = () => {
    axios.get('/v1/tipo-evaluacion')
      .then(res => {
        const data = res.data.map(item => ({
          ...item,
          estadoId: item.estado?.id || item.estadoId,
        }));
        setTipoEvaluacion(data);
      })
      .catch(() => {
        setMessage({
          open: true,
          severity: "error",
          text: "Error al cargar los tipos de evaluacion"
        });
      });
  };

  useEffect(() => {
    reloadData();
  }, []);

  return (
    <div>
      <h1>Gestión de Tipo de Evaluacion</h1>

      <MessageSnackBar message={message} setMessage={setMessage} />

      <TipoEvaluacionForm
        open={formOpen}
        setOpen={setFormOpen}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />

      <TipoEvaluacionGrid
        rows={TipoEvaluacion}
        selectedRow={selectedRow}
        setSelectedRow={(row) => {
          setSelectedRow(row);
          setFormOpen(true);
        }}
      />
    </div>
  );
}
