/*=============================================================================
 Nombre del archivo : TipoMovimientoForm.jsx
 Descripcion        : Formulario modal del modulo de tipo de movimiento.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de tipo de  |
 |            |         |                      | movimiento.                                   |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import * as React from "react";
import PropTypes from "prop-types";
import axios from "@/lib/http.js";
import {
  Button, Dialog, DialogActions, DialogContent,
  DialogContentText, DialogTitle, TextField, FormControl,
  InputLabel, Select, MenuItem
} from "@mui/material";
import StackButtons from "@/components/StackButtons";

import { validateCamposBase } from "@/components/utils/validations";

export default function TipoMovimientoForm({ selectedRow, setSelectedRow, setMessage, reloadData }) {
  const [open, setOpen] = React.useState(false);
  const [methodName, setMethodName] = React.useState("");
  const [movimientos, setMovimientos] = React.useState([]);
  const [errors, setErrors] = React.useState({});

  const initialData = {
    nombre: "",
    descripcion: "",
    estado: "",
    movimientoId: ""
  };

  const [formData, setFormData] = React.useState(initialData);

  const loadMovimientos = () => {
    axios.get("/v1/movimiento")
      .then(res => {
        const data = res.data;
        setMovimientos(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setMessage({ open: true, severity: "error", text: "Error al cargar movimientos" });
      });
  };

  const create = () => {
    setFormData(initialData);
    setMethodName("Crear");
    setErrors({});
    loadMovimientos();
    setOpen(true);
  };

  const update = () => {
    if (!selectedRow?.id) {
      setMessage({ open: true, severity: "error", text: "Selecciona un tipo de movimiento para editar." });
      return;
    }

    setFormData({
      nombre: selectedRow.nombre || "",
      descripcion: selectedRow.descripcion || "",
      estado: selectedRow.estadoId?.toString() || "",
      movimientoId: selectedRow.movimientoId?.toString() || ""
    });

    setMethodName("Actualizar");
    setErrors({});
    loadMovimientos();
    setOpen(true);
  };

  const deleteRow = () => {
    if (!selectedRow?.id) {
      setMessage({ open: true, severity: "error", text: "Selecciona un tipo de movimiento para eliminar." });
      return;
    }

    axios.delete(`/v1/tipo_movimiento/${selectedRow.id}`)
      .then(() => {
        setMessage({
          open: true,
          severity: "success",
          text: "Tipo de movimiento eliminado correctamente."
        });
        setSelectedRow({ id: 0 });
        reloadData();
      })
      .catch(err => {
        const status = err?.response?.status;
        const rawData = err?.response?.data;
        const rawString = JSON.stringify(rawData || "").toLowerCase();

        let userMsg = "Error al eliminar el tipo de movimiento.";

        // Caso típico: referencia en otras tablas → 409 o Foreign Key
        if (
          status === 409 ||
          rawString.includes("foreign key") ||
          rawString.includes("clave foránea") ||
          rawString.includes("fk") ||
          rawString.includes("constraint")
        ) {
          userMsg =
            "No se puede eliminar el tipo de movimiento porque está siendo usado en otros datos (por ejemplo movimientos, kardex u otros registros relacionados).";
        } else if (typeof rawData === "string" && rawData.trim()) {
          userMsg = rawData;
        } else if (rawData?.message) {
          userMsg = rawData.message;
        } else if (err.message) {
          userMsg = err.message;
        }

        setMessage({
          open: true,
          severity: "error",
          text: userMsg,
        });
      });
  };

  const handleClose = () => {
    setOpen(false);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const e = {};

    // Validación central (nombre/descripcion/estado)
    const baseErrors = validateCamposBase({
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      estado: formData.estado,
    });

    if (baseErrors.nombre) e.nombre = baseErrors.nombre;
    if (baseErrors.descripcion) e.descripcion = baseErrors.descripcion;
    if (baseErrors.estado) e.estado = baseErrors.estado;
    if (baseErrors._security) e._security = baseErrors._security;

    // Checks locales
    if (!formData.nombre.trim()) e.nombre = e.nombre || "El nombre es obligatorio.";
    if (!formData.descripcion.trim()) e.descripcion = e.descripcion || "La descripción es obligatoria.";

    if (!formData.movimientoId) e.movimientoId = "Debe seleccionar un movimiento.";

    if (!["1", "2"].includes(formData.estado)) {
      e.estado = e.estado || "Debe seleccionar un estado.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const token = localStorage.getItem("token");
    let empresaId = null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      empresaId = payload.empresaId;
    } catch (e) {
      setMessage({ open: true, severity: "error", text: "Error al obtener empresa del token" });
      return;
    }

    const payload = {
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      estadoId: parseInt(formData.estado, 10),
      movimientoId: parseInt(formData.movimientoId, 10),
      empresaId
    };

    const method = methodName === "Crear" ? axios.post : axios.put;
    const url = methodName === "Crear"
      ? "/v1/tipo_movimiento"
      : `/v1/tipo_movimiento/${selectedRow.id}`;

    method(url, payload)
      .then(() => {
        setMessage({
          open: true,
          severity: "success",
          text: methodName === "Crear"
            ? "Tipo de movimiento creado con éxito!"
            : "Tipo de movimiento actualizado con éxito!"
        });
        setOpen(false);
        setSelectedRow({ id: 0 });
        reloadData();
      })
      .catch(err => {
        setMessage({
          open: true,
          severity: "error",
          text: `Error: ${err.message || "Network Error"}`,
        });
      });
  };

  return (
    <>
      <StackButtons methods={{ create, update, deleteRow }} />
      <Dialog open={open} onClose={handleClose}>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{methodName} Tipo de Movimiento</DialogTitle>
          <DialogContent>
            <DialogContentText>
              {errors._security || "Formulario para gestionar tipos de movimiento"}
            </DialogContentText>

            <TextField
              fullWidth
              margin="dense"
              name="nombre"
              label="Nombre"
              value={formData.nombre}
              onChange={handleChange}
              error={!!errors.nombre}
              helperText={errors.nombre}
            />
            <TextField
              fullWidth
              margin="dense"
              name="descripcion"
              label="Descripción"
              value={formData.descripcion}
              onChange={handleChange}
              error={!!errors.descripcion}
              helperText={errors.descripcion}
            />

            <FormControl fullWidth margin="normal" error={!!errors.movimientoId}>
              <InputLabel>Movimiento</InputLabel>
              <Select
                name="movimientoId"
                value={formData.movimientoId}
                onChange={handleChange}
                label="Movimiento"
              >
                <MenuItem value="">Seleccione...</MenuItem>
                {Array.isArray(movimientos) &&
                  movimientos.map((m) => (
                    <MenuItem key={m.id} value={m.id}>
                      {m.nombre}
                    </MenuItem>
                  ))}
              </Select>
              {errors.movimientoId && (
                <p
                  style={{
                    color: "#d32f2f",
                    margin: "3px 14px 0",
                    fontSize: "0.75rem",
                  }}
                >
                  {errors.movimientoId}
                </p>
              )}
            </FormControl>

            <FormControl fullWidth margin="normal" error={!!errors.estado}>
              <InputLabel>Estado</InputLabel>
              <Select
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                label="Estado"
              >
                <MenuItem value="">Seleccione...</MenuItem>
                <MenuItem value="1">Activo</MenuItem>
                <MenuItem value="2">Inactivo</MenuItem>
              </Select>
              {errors.estado && (
                <p
                  style={{
                    color: "#d32f2f",
                    margin: "3px 14px 0",
                    fontSize: "0.75rem",
                  }}
                >
                  {errors.estado}
                </p>
              )}
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancelar</Button>
            <Button type="submit">{methodName}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

TipoMovimientoForm.propTypes = {
  selectedRow: PropTypes.object.isRequired,
  setSelectedRow: PropTypes.func.isRequired,
  setMessage: PropTypes.func.isRequired,
  reloadData: PropTypes.func.isRequired,
};
