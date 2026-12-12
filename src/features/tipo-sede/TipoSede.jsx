/*=============================================================================
 Nombre del archivo : TipoSede.jsx
 Descripcion        : Contenedor principal del modulo de tipo de sede.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/tipo-sede.  |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import TipoSedeForm from "./TipoSedeForm";
import TipoSedeGrid from "./TipoSedeGrid";

export default function TipoSede() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [tiposSede, setTiposSede] = useState([]);

  const reloadData = () => {
    axios.get("/v1/tipo_sede")
      .then((res) => {
        const datos = res.data.map((item) => ({
          ...item,
          id: item.id,
          estadoId: item.estadoId
        }));
        setTiposSede(datos);
      })
      .catch((err) => {
        console.error("❌ Error al cargar tipos de sede:", err);
        setMessage({
          open: true,
          severity: "error",
          text: "Error al cargar datos",
        });
      });
  };

  useEffect(() => {
    reloadData();
  }, []);

  return (
    <div>
      <h1>Gestión de Tipos de Sede</h1>
      <MessageSnackBar message={message} setMessage={setMessage} />
      <TipoSedeForm
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />
      <TipoSedeGrid
        tiposSede={tiposSede}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </div>
  );
}
