/*=============================================================================
 Nombre del archivo : ProductoCategoria.jsx
 Descripcion        : Modulo principal para la gestion de categorias de producto.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Se migra el modulo a                          |
 | 2026-12-19 | 0.4.0   | Laura Nossa          | Se retiran imports y variables sin uso.       |
 |            |         |                      | src/features/producto-categoria.              |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState, useEffect } from "react";
import axios from "@/lib/http.js";
import MessageSnackBar from "@/components/MessageSnackBar";
import ProductoCategoriaForm from "./ProductoCategoriaForm.jsx";
import ProductoCategoriaGrid from "./ProductoCategoriaGrid.jsx";

export default function ProductoCategoria() {
  const [selectedRow, setSelectedRow] = useState({ id: 0 });
  const [message, setMessage] = useState({ open: false, severity: "success", text: "" });
  const [categorias, setCategorias] = useState([]);
  const [formOpen, setFormOpen] = useState(false);

  const reloadData = () => {
    axios.get('/v1/producto_categoria')
      .then(res => {
        const data = res.data.map(item => ({
          ...item,
          estadoId: item.estado?.id || item.estadoId,
        }));
        setCategorias(data);
      })
      .catch(() => {
        setMessage({
          open: true,
          severity: "error",
          text: "Error al cargar categorías"
        });
      });
  };

  useEffect(() => {
    reloadData();
  }, []);

  return (
    <div>
      <h1>Categorías de Producto</h1>

      <MessageSnackBar message={message} setMessage={setMessage} />

      <ProductoCategoriaForm
        open={formOpen}
        setOpen={setFormOpen}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        setMessage={setMessage}
        reloadData={reloadData}
      />

      <ProductoCategoriaGrid
        rows={categorias}
        selectedRow={selectedRow}
        setSelectedRow={(row) => {
          setSelectedRow(row);
          setFormOpen(true);
        }}
      />
    </div>
  );
}
