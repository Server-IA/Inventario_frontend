/*=============================================================================
 Nombre del archivo : FormCategoriaActividad.jsx
 Descripcion        : Formulario de registro de categorías de actividad.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-04 | 0.5.0   | Alexander Lozada     | Registro de categoría de    |
 |            |         |                      | actividad (HU-048.2).       |
 | 2026-12-04 | 0.6.0   | Alexander Lozada     | Modo edición con datos      |
 |            |         |                      | precargados (HU-048.3).     |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import axios from "../../axiosConfig";
import {
  emptyForm,
  validateCategoriaActividad,
  buildPayload,
  parseServerError,
} from "./categoriaActividadValidation";

export default function FormCategoriaActividad({ open, setOpen, selectedRow = null, setMessage, onSaved }) {
  const { t } = useTranslation();
  const isEdit = Boolean(selectedRow?.id);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formAlert, setFormAlert] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      isEdit
        ? { nombre: selectedRow.nombre || "", descripcion: selectedRow.descripcion || "" }
        : emptyForm
    );
    setErrors({});
    setFormAlert("");
  }, [open, isEdit, selectedRow]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleClose = () => {
    if (!saving) setOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const codes = validateCategoriaActividad(form);
    if (Object.keys(codes).length > 0) {
      setErrors(
        Object.fromEntries(
          Object.entries(codes).map(([campo, code]) => [campo, t(`costos.categoriaActividad.form.validation.${code}`)])
        )
      );
      setFormAlert("");
      return;
    }

    setSaving(true);
    setErrors({});
    setFormAlert("");

    try {
      const payload = buildPayload(form);
      const { data } = isEdit
        ? await axios.put(`/v1/categorias-actividad/${selectedRow.id}`, payload)
        : await axios.post("/v1/categorias-actividad", payload);
      setMessage({
        open: true,
        severity: "success",
        text: data?.mensaje || t(`costos.categoriaActividad.messages.${isEdit ? "updated" : "created"}`),
      });
      setOpen(false);
      onSaved?.();
    } catch (error) {
      // El formulario sigue abierto y conserva lo diligenciado.
      const { fieldErrors, detail } = parseServerError(error);
      setErrors(fieldErrors);
      setFormAlert(detail || t("costos.categoriaActividad.messages.saveError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ component: "form", onSubmit: handleSubmit, noValidate: true }}
    >
      <DialogTitle>
        {t(isEdit ? "costos.categoriaActividad.form.editTitle" : "costos.categoriaActividad.form.title")}
      </DialogTitle>

      <DialogContent dividers>
        {formAlert && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {formAlert}
          </Alert>
        )}

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}>
          <TextField
            name="nombre"
            label={t("costos.categoriaActividad.form.fields.nombre")}
            value={form.nombre}
            onChange={handleChange}
            required
            fullWidth
            autoFocus
            error={Boolean(errors.nombre)}
            helperText={
              errors.nombre ||
              t("costos.categoriaActividad.form.helpers.charLimit", { count: form.nombre.length, max: 100 })
            }
            inputProps={{ maxLength: 100 }}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            name="descripcion"
            label={t("costos.categoriaActividad.form.fields.descripcion")}
            value={form.descripcion}
            onChange={handleChange}
            fullWidth
            multiline
            rows={3}
            error={Boolean(errors.descripcion)}
            helperText={
              errors.descripcion ||
              t("costos.categoriaActividad.form.helpers.charLimit", { count: form.descripcion.length, max: 1000 })
            }
            inputProps={{ maxLength: 1000 }}
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 1.5 }}>
        <Button onClick={handleClose} disabled={saving} color="inherit">
          {t("common.actions.cancel", "Cancelar")}
        </Button>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? t("common.actions.saving", "Guardando...") : t("common.actions.save", "Guardar")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

FormCategoriaActividad.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  selectedRow: PropTypes.object,
  setMessage: PropTypes.func.isRequired,
  onSaved: PropTypes.func,
};
