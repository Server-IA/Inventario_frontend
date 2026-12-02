/*=============================================================================
 Nombre del archivo : TipoEspacioForm.jsx
 Descripcion        : Formulario modal del modulo de tipo de espacio.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                       |
 +------------+---------+----------------------+----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario del        |
 |            |         |                      | modulo.                                      |
 +------------+---------+----------------------+----------------------------------------------+
=============================================================================*/
import * as React from "react";
import PropTypes from "prop-types";
import axios from "@/lib/http.js";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from "@mui/material";
import StackButtons from "@/components/StackButtons";
import { validateCamposBase } from "@/components/utils/validations";

export default function TipoEspacioForm({
  selectedRow,
  setSelectedRow,
  setMessage,
  reloadData,
}) {
  const [open, setOpen] = React.useState(false);
  const [methodName, setMethodName] = React.useState("");

  const initialData = {
    nombre: "",
    descripcion: "",
    estado: "",
  };

  const [formData, setFormData] = React.useState(initialData);
  const [errors, setErrors] = React.useState({}); // <<-- FALTABA ESTO

  const create = () => {
    setFormData(initialData);
    setErrors({});
    setMethodName("Add");
    setOpen(true);
  };

  const update = () => {
    if (!selectedRow?.id) {
      setMessage({
        open: true,
        severity: "error",
        text: "Selecciona un tipo de espacio para editar.",
      });
      return;
    }

    setFormData({
      nombre: selectedRow.nombre || "",
      descripcion: selectedRow.descripcion || "",
      estado: selectedRow.estadoId?.toString() || "",
    });

    setErrors({});
    setMethodName("Update");
    setOpen(true);
  };

  const deleteRow = () => {
    if (!selectedRow?.id) {
      setMessage({
        open: true,
        severity: "error",
        text: "Selecciona un tipo de espacio para eliminar.",
      });
      return;
    }

    axios
      .delete(`/v1/tipo_espacio/${selectedRow.id}`)
      .then(() => {
        setMessage({
          open: true,
          severity: "success",
          text: "Tipo de espacio eliminado correctamente.",
        });
        setSelectedRow({ id: 0 });
        reloadData();
      })
      .catch((err) => {
        setMessage({
          open: true,
          severity: "error",
          text: `Error al eliminar: ${err.message}`,
        });
      });
  };

  const handleClose = () => {
    setOpen(false);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const e = {};

    // Validación central (nombre/descripcion/estado)
    const baseErrors = validateCamposBase({
      nombre: formData.nombre,
      descripcion: formData.descripcion || "",
      estado: formData.estado,
    });

    if (baseErrors.nombre) e.nombre = baseErrors.nombre;
    if (baseErrors.estado) e.estado = baseErrors.estado;
    // Solo mostramos error de descripción si el usuario escribió algo (no la hacemos obligatoria)
    if (formData.descripcion?.trim() && baseErrors.descripcion) {
      e.descripcion = baseErrors.descripcion;
    }
    if (baseErrors._security) e._security = baseErrors._security;

    // Rango de estado permitido (refuerzo)
    if (!["1", "2"].includes(formData.estado)) {
      e.estado = e.estado || "Debe seleccionar un estado válido.";
    }

    setErrors(e);

    // Si quieres, puedes mostrar errores de seguridad en un snackbar:
    // if (e._security) {
    //   setMessage({ open: true, severity: "error", text: e._security });
    // }

    return Object.keys(e).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      estadoId: parseInt(formData.estado, 10),
    };

    const method = methodName === "Add" ? axios.post : axios.put;
    const url =
      methodName === "Add"
        ? "/v1/tipo_espacio"
        : `/v1/tipo_espacio/${selectedRow.id}`;

    method(url, payload)
      .then(() => {
        setMessage({
          open: true,
          severity: "success",
          text:
            methodName === "Add"
              ? "Tipo de espacio creado!"
              : "Tipo de espacio actualizado!",
        });
        setOpen(false);
        setSelectedRow({ id: 0 });
        setErrors({});
        reloadData();
      })
      .catch((err) => {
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
        <form onSubmit={handleSubmit} noValidate>
          <DialogTitle>{methodName} Tipo de Espacio</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Formulario para tipo de espacio
            </DialogContentText>

            <TextField
              fullWidth
              margin="dense"
              required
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

            <FormControl
              fullWidth
              margin="normal"
              required
              error={!!errors.estado}
            >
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
                <FormHelperText>{errors.estado}</FormHelperText>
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

TipoEspacioForm.propTypes = {
  selectedRow: PropTypes.object.isRequired,
  setSelectedRow: PropTypes.func.isRequired,
  setMessage: PropTypes.func.isRequired,
  reloadData: PropTypes.func.isRequired,
};
