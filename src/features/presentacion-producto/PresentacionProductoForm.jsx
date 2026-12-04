/*=============================================================================
 Nombre del archivo : PresentacionProductoForm.jsx
 Descripcion        : Formulario modal del modulo de producto presentacion.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de          |
 |            |         |                      | producto presentacion.                        |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import axios from "@/lib/http.js";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, FormControl, InputLabel, Select, MenuItem, Grid, FormHelperText, FormControlLabel, Switch
} from "@mui/material";
import StackButtons from "@/components/StackButtons";
import { validateCamposBase } from "@/components/utils/validations";

export default function PresentacionProductoForm({
  selectedRow = {},
  setSelectedRow = () => {},
  setMessage = () => {},
  reloadData = () => {},
}) {
  // Estado de diálogo y modo
  const [dialogOpen, setDialogOpen] = useState(false);
  const [methodName, setMethodName] = useState("Crear");

  // Estado del formulario
  const initialData = {
    productoId: "",
    nombre: "",              // Nombre de la Presentación
    unidadId: "",
    descripcion: "",
    cantidad: "",
    marcaId: "",
    presentacionId: "",      // Tipo de Presentación
    estadoId: "",            // 1/2
    desagregar: false,       // UI: Devolutivo (backend usa "desgregar")
  };
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});

  // Catálogos
  const [productos, setProductos] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [presentaciones, setPresentaciones] = useState([]);

  // Helpers
  const toList = (res) => {
    const d = res?.data;
    if (Array.isArray(d)) return d;
    if (Array.isArray(d?.content)) return d.content;
    if (Array.isArray(d?.data)) return d.data;
    return [];
  };

  // empresaId desde el token (ajusta si tu payload es distinto)
  let empresaId = null;
  try {
    const rawToken = localStorage.getItem("token");
    if (rawToken) {
      const payload = JSON.parse(atob(rawToken.split(".")[1]));
      empresaId = payload?.empresa?.id ?? payload?.empresaId ?? null;
    }
  } catch (e) {
    console.error("Error al leer empresaId desde el token", e);
  }

  useEffect(() => {
    axios.get("/v1/items/producto/0").then(r => setProductos(toList(r))).catch(() => setProductos([]));
    axios.get("/v1/items/unidad/0").then(r => setUnidades(toList(r))).catch(() => setUnidades([]));
    axios.get("/v1/items/marca/0").then(r => setMarcas(toList(r))).catch(() => setMarcas([]));
    axios.get("/v1/items/presentacion/0").then(r => setPresentaciones(toList(r))).catch(() => setPresentaciones([]));
  }, []);

  // Acciones CRUD (abre diálogo en modo crear/editar)
  const create = () => {
    setFormData(initialData);
    setErrors({});
    setMethodName("Crear");
    setDialogOpen(true);
  };

  const update = async () => {
    if (!selectedRow?.id) {
      setMessage({ open: true, severity: "error", text: "Selecciona una presentación para editar." });
      return;
    }

    let row = selectedRow;
    try {
      const res = await axios.get(`/v1/producto_presentacion/${selectedRow.id}`);
      row = res?.data ?? selectedRow;
    } catch {
      row = selectedRow;
    }

    setFormData({
      productoId: row.productoId ?? "",
      nombre: row.nombre ?? "",
      unidadId: row.unidadId ?? "",
      descripcion: row.descripcion ?? "",
      cantidad: row.cantidad ?? "",
      marcaId: row.marcaId ?? "",
      presentacionId: row.presentacionId ?? "",
      estadoId: (row.estadoId ?? "").toString(),
      desagregar: Boolean(row.desgregar ?? row.desagregar ?? row.devolutivo ?? false),
    });
    setErrors({});
    setMethodName("Actualizar");
    setDialogOpen(true);
  };

  const deleteRow = () => {
    if (!selectedRow?.id) {
      setMessage({ open: true, severity: "error", text: "Selecciona una presentación para eliminar." });
      return;
    }
    axios.delete(`/v1/producto_presentacion/${selectedRow.id}`)
      .then(() => {
        setMessage({ open: true, severity: "success", text: "Eliminado correctamente." });
        setSelectedRow({});
        reloadData();
      })
      .catch(err => {
        setMessage({ open: true, severity: "error", text: `Error al eliminar: ${err.message}` });
      });
  };

  // Handlers de formulario
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const e = {};

    // Validación central (usa tu validador común)
    const baseErrors = validateCamposBase({
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      estado: formData.estadoId, // el validador espera 'estado'
    });

    if (baseErrors.nombre) e.nombre = baseErrors.nombre;
    if (baseErrors.descripcion) e.descripcion = baseErrors.descripcion;
    if (baseErrors.estado) e.estadoId = baseErrors.estado;
    if (baseErrors._security) e._security = baseErrors._security;

    // Checks locales
    if (!formData.productoId) e.productoId = "Campo requerido";
    if (!String(formData.nombre).trim()) e.nombre = e.nombre || "Campo requerido";
    if (!formData.unidadId) e.unidadId = "Campo requerido";
    if (!String(formData.descripcion).trim()) e.descripcion = e.descripcion || "Campo requerido";
    if (formData.cantidad === "" || formData.cantidad === null) e.cantidad = "Campo requerido";
    if (!formData.marcaId) e.marcaId = "Campo requerido";
    if (!formData.presentacionId) e.presentacionId = "Campo requerido";
    if (!formData.estadoId) e.estadoId = e.estadoId || "Campo requerido";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const toInt = v => (v === "" || v == null ? null : parseInt(v, 10));
  const toFloat = v => (v === "" || v == null ? null : parseFloat(v));

  const handleSubmit = (e) => {
    e.preventDefault();
    const isValid = validate();
    if (!isValid) return;

    const payload = {
      ...formData,
      productoId: toInt(formData.productoId),
      unidadId: toInt(formData.unidadId),
      cantidad: toFloat(formData.cantidad),
      marcaId: toInt(formData.marcaId),
      presentacionId: toInt(formData.presentacionId),
      estadoId: toInt(formData.estadoId),
      desgregar: Boolean(formData.desagregar),
      desagregar: Boolean(formData.desagregar),
      empresaId,
    };

    const isCreate = methodName === "Crear";
    const method = isCreate ? axios.post : axios.put;
    const url = isCreate ? "/v1/producto_presentacion" : `/v1/producto_presentacion/${selectedRow.id}`;

    method(url, payload)
      .then(() => {
        setMessage({ open: true, severity: "success", text: isCreate ? "Creado con éxito!" : "Actualizado con éxito!" });
        setDialogOpen(false);
        setSelectedRow({});
        reloadData();
      })
      .catch(err => {
        setMessage({ open: true, severity: "error", text: `Error: ${err.message}` });
      });
  };

  // Para dibujar selects sin repetir JSX
  const selectFields = useMemo(() => ([
    { label: "Producto", name: "productoId", options: productos },
    { label: "Unidad", name: "unidadId", options: unidades },
    { label: "Marca", name: "marcaId", options: marcas },
    { label: "Presentación", name: "presentacionId", options: presentaciones },
  ]), [productos, unidades, marcas, presentaciones]);

  return (
    <>
      <StackButtons methods={{ create, update, deleteRow }} />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{methodName} Producto – Presentación</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} mt={1}>
              {/* 1) Producto, 3) Unidad, 6) Marca, 7) Tipo de Presentación */}
              {selectFields.map((field) => (
                <Grid item xs={12} sm={6} key={field.name}>
                  <FormControl fullWidth error={!!errors[field.name]}>
                    <InputLabel>{field.label}</InputLabel>
                    <Select
                      name={field.name}
                      value={formData[field.name]}
                      onChange={handleChange}
                      label={field.label}
                    >
                      <MenuItem value="">Seleccione...</MenuItem>
                      {(Array.isArray(field.options) ? field.options : []).map(opt => (
                        <MenuItem key={opt.id} value={opt.id}>
                          {opt.nombre ?? opt.name ?? `#${opt.id}`}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors[field.name] && <FormHelperText>{errors[field.name]}</FormHelperText>}
                  </FormControl>
                </Grid>
              ))}

              {/* 2) Nombre de la Presentación */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth name="nombre" label="Nombre de la Presentación"
                  value={formData.nombre}
                  onChange={handleChange}
                  error={!!errors.nombre}
                  helperText={errors.nombre}
                />
              </Grid>

              {/* 4) Descripción */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth name="descripcion" label="Descripción"
                  value={formData.descripcion}
                  onChange={handleChange}
                  error={!!errors.descripcion}
                  helperText={errors.descripcion}
                />
              </Grid>

              {/* 5) Cantidad */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth type="number" inputProps={{ step: "any", min: 0 }}
                  name="cantidad" label="Cantidad"
                  value={formData.cantidad}
                  onChange={handleChange}
                  error={!!errors.cantidad}
                  helperText={errors.cantidad}
                />
              </Grid>

              {/* 8) Estado */}
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.estadoId}>
                  <InputLabel>Estado</InputLabel>
                  <Select name="estadoId" value={formData.estadoId} onChange={handleChange} label="Estado">
                    <MenuItem value="">Seleccione...</MenuItem>
                    <MenuItem value="1">Activo</MenuItem>
                    <MenuItem value="2">Inactivo</MenuItem>
                  </Select>
                  {errors.estadoId && <FormHelperText>{errors.estadoId}</FormHelperText>}
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <FormControlLabel
                    control={
                      <Switch
                        name="desagregar"
                        checked={Boolean(formData.desagregar)}
                        onChange={handleChange}
                      />
                    }
                    label="Devolutivo"
                  />
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button type="submit">{methodName}</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}

PresentacionProductoForm.propTypes = {
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func.isRequired,
  setMessage: PropTypes.func.isRequired,
  reloadData: PropTypes.func.isRequired,
};
