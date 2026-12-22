/*=============================================================================
 Nombre del archivo : PresentacionGrid.jsx
 Descripcion        : Grilla del modulo de presentaciones.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra la grilla de              |
 | 2026-12-19 | 0.4.0   | Laura Nossa          | Se retiran imports y variables sin uso.       |
 |            |         |                      | presentacion.                                 |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useState } from "react";
import PropTypes from "prop-types";
import { DataGrid } from "@mui/x-data-grid";
import { Box } from "@mui/material";

export default function PresentacionGrid({ rows = [], setSelectedRow = () => {} }) {
  const [paginationModel, setPaginationModel] = useState({
    pageSize: 5,
    page: 0,
  });

  const columns = [
    { field: "id", headerName: "ID", width: 80 },
    { field: "nombre", headerName: "Nombre", width: 200 },
    { field: "descripcion", headerName: "Descripción", width: 300 },
    {
      field: "estadoId",
      headerName: "Estado",
      width: 150,
      valueFormatter: ({ value }) => (value === 1 ? "Activo" : "Inactivo"),
    },
    {
      field: "empresaId",
      headerName: "Empresa",
      width: 150,
    }
  ];

  return (
    <Box sx={{ width: "100%", mt: 2 }}>
      <DataGrid
        rows={rows}
        columns={columns}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[5, 10, 25]}
        getRowId={(row) => row.id}
        onRowClick={(params) => setSelectedRow(params.row)}
        disableSelectionOnClick
        autoHeight
      />
    </Box>
  );
}

PresentacionGrid.propTypes = {
  rows: PropTypes.array.isRequired,
  selectedRow: PropTypes.object.isRequired,
  setSelectedRow: PropTypes.func.isRequired,
};
