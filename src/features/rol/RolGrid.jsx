/*=============================================================================
Nombre del archivo : GridRol.jsx
Descripción        : Grilla para la gestión de roles.
===============================================================================
CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Versión |      Autor           | Descripción del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-05-22 | 0.4.0   | Cesar Medina         | Creación del archivo.       |
| 2026-09-30 | 0.4.0   | Jeisson Sanchez      | [Issue #320] Quitar barra de herramientas innecesaria (quickFilter) y mapear estado con chip visual. |
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
// src/features/rol/RolGrid.jsx
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import AppDataGrid from "@/components/common/AppDataGrid";

const LS_KEY = "gridRol:columnVisibility:v1";
const DEFAULT_COLUMN_VISIBILITY = {
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
  deletedBy: false,
  deletedAt: false,
};

/* ---------- GridRol ---------- */
export default function RolGrid({
  rows = [],
  loading = false,
  selectedRow = null,
  setSelectedRow = () => {},
}) {
  /* ---------- Columnas ---------- */
  const columns = useMemo(
    () => [
      { field: "id", headerName: "ID", width: 90, type: "number" },
      { field: "nombre", headerName: "Nombre", flex: 1, minWidth: 220 },
      { field: "descripcion", headerName: "Descripción", flex: 1.4, minWidth: 260 },
      { field: "estadoNombre", headerName: "Estado", width: 160, type: "status" },

      // Auditoría
      { field: "createdBy", headerName: "Creado por", width: 130, type: "number" },
      { field: "createdAt", headerName: "Creado el", width: 200 },
      { field: "updatedBy", headerName: "Actualizado por", width: 140, type: "number" },
      { field: "updatedAt", headerName: "Actualizado el", width: 200 },
      { field: "deletedBy", headerName: "Eliminado por", width: 140, type: "number" },
      { field: "deletedAt", headerName: "Eliminado el", width: 200 },
    ],
    []
  );

  /* ---------- Persistencia visibilidad ---------- */
  const [columnVisibilityModel, setColumnVisibilityModel] = useState(
    DEFAULT_COLUMN_VISIBILITY
  );

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      setColumnVisibilityModel({
        ...DEFAULT_COLUMN_VISIBILITY,
        ...saved,
      });
    } catch {
      // ignore
      setColumnVisibilityModel(DEFAULT_COLUMN_VISIBILITY);
    }
  }, []);

  const handleVisibilityChange = (model) => {
    setColumnVisibilityModel(model);
    localStorage.setItem(LS_KEY, JSON.stringify(model));
  };

  return (
    <Box sx={{ width: "100%", mt: 1 }}>
      <AppDataGrid
        rows={Array.isArray(rows) ? rows : []}
        columns={columns}
        getRowId={(r) => r.id}
        loading={loading}
        selectedRow={selectedRow}
        setSelectedRow={setSelectedRow}
        columnVisibilityModel={columnVisibilityModel}
        onColumnVisibilityModelChange={handleVisibilityChange}
        columnVisibilityKey={LS_KEY}
        pageSizeOptions={[5, 10, 20, 50]}
        autoHeight
        sx={{
          minHeight: 300,
          "& .MuiDataGrid-virtualScroller": { overflow: "auto" },
        }}
      />
    </Box>
  );
}

RolGrid.propTypes = {
  rows: PropTypes.array,
  loading: PropTypes.bool,
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func,
};
