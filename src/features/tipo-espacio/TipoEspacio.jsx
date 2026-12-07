/*=============================================================================
 Nombre del archivo : TipoEspacio.jsx
 Descripcion        : Contenedor principal del modulo de tipo de espacio.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                       |
 +------------+---------+----------------------+----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra el modulo a src/features/tipo-      |
 |            |         |                      | espacio.                                     |
 +------------+---------+----------------------+----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import TipoEspacioForm from "./TipoEspacioForm";
import TipoEspacioGrid from "./TipoEspacioGrid";

export default function TipoEspacio() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [tiposEspacio, setTiposEspacio] = useState([]);

  const reloadData = () => {
    axios.get("/v1/tipo_espacio")
      .then((res) => {
        const datos = res.data.map((item) => ({
          ...item,
          id: item.id,
          estadoId: item.estadoId
        }));
        setTiposEspacio(datos);
      })
      .catch((err) => {
        console.error("❌ Error al cargar tipos de espacio:", err);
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
      <h1>Gestión de Tipos de Espacio</h1>
      <MessageSnackBar message={message} setMessage={setMessage} />
      <TipoEspacioForm
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />
      <TipoEspacioGrid
        tiposEspacio={tiposEspacio}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
      />
    </div>
  );
}
