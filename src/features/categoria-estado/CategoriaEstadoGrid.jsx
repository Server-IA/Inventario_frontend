import React from "react";
/*=============================================================================
 Nombre del archivo : CategoriaEstadoGrid.jsx
 Descripcion        : Grilla del modulo de categoria de estado.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra la grilla de categoria    |
 |            |         |                      | de estado.                                    |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import AppDataGrid from "@/components/common/AppDataGrid";

export default function CategoriaEstadoGrid({
  rows = [],
  selectedRow = null,
  setSelectedRow = () => {},
}) {
  const columns = [
    { field: "id", headerName: "ID", width: 90 },
    { field: "nombre", headerName: "Nombre", width: 250 },
    { field: "descripcion", headerName: "Descripcion", width: 400 },
  ];

  return (
    <Box sx={{ width: "100%", mt: 2 }}>
      <AppDataGrid
        rows={Array.isArray(rows) ? rows : []}
        columns={columns}
        getRowId={(r) => r.id}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        pageSizeOptions={[5, 10, 25, 50]}
        autoHeight
        containerSx={{ borderRadius: 4 }}
      />
    </Box>
  );
}

CategoriaEstadoGrid.propTypes = {
  rows: PropTypes.array,
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func,
};
