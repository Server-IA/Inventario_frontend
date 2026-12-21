/*=============================================================================
 Nombre del archivo : TipoBloqueForm.jsx
 Descripcion        : Formulario modal del modulo de tipo de bloque.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de tipo de  |
 |            |         |                      | bloque.                                       |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Usa FormModal; sin campo de estado (RF-048).  |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Formulario de creación y edición de tipos de bloque.
 * @module TipoBloqueForm
 */
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Box, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import FormModal from "@/components/common/FormModal";
import { resolveErrorText, resolveFieldErrors } from "@/components/utils/apiErrors";
import { DESCRIPCION_MAX, ESTADO_ACTIVO, INVALID_CHARS, NOMBRE_MAX } from "./tipoBloqueUtils";

const initialData = { nombre: "", descripcion: "" };

/**
 * Modal para agregar o editar un tipo de bloque.
 * Al crear envía `estadoId: 1`; al editar reenvía el estado actual.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {"create"|"edit"} props.mode Modo del formulario.
 * @param {Object|null} props.tipoBloque Tipo a editar.
 * @param {function} props.onClose Cierra el modal sin guardar.
 * @param {function} props.onSaved Recibe el mensaje de éxito después de guardar.
 * @returns {JSX.Element}
 */
export default function TipoBloqueForm({ open, mode, tipoBloque, onClose, onSaved }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;
    setFormData(
      isEdit && tipoBloque
        ? { nombre: tipoBloque.nombre ?? "", descripcion: tipoBloque.descripcion ?? "" }
        : initialData
    );
    setErrors({});
    setServerError("");
  }, [open, isEdit, tipoBloque]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("tipoBloque.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("tipoBloque.validation.nameMax", { max: NOMBRE_MAX });
    else if (INVALID_CHARS.test(nombre)) next.nombre = t("tipoBloque.validation.invalidChars");
    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("tipoBloque.validation.descriptionMax", { max: DESCRIPCION_MAX });
    } else if (INVALID_CHARS.test(formData.descripcion)) {
      next.descripcion = t("tipoBloque.validation.invalidChars");
    }
    setErrors(next);
    setServerError(next.nombre && !nombre ? t("tipoBloque.validation.requiredBanner") : "");
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");
    const payload = {
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion.trim() || null,
      estadoId: isEdit ? tipoBloque?.estadoId ?? ESTADO_ACTIVO : ESTADO_ACTIVO,
    };
    try {
      if (isEdit) {
        await axios.put(`/v1/tipo_bloque/${tipoBloque.id}`, payload);
      } else {
        await axios.post("/v1/tipo_bloque", payload);
      }
      onSaved(t(isEdit ? "tipoBloque.messages.updated" : "tipoBloque.messages.created"));
    } catch (error) {
      const fieldErrors = resolveFieldErrors(error);
      setErrors({ nombre: fieldErrors.nombre, descripcion: fieldErrors.descripcion });
      setServerError(resolveErrorText(error, t, "tipoBloque.messages.genericError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={t(isEdit ? "tipoBloque.form.editTitle" : "tipoBloque.form.createTitle")}
      saving={saving}
      errorMessage={serverError}
    >
      <TextField
        name="nombre"
        label={t("tipoBloque.form.name")}
        value={formData.nombre}
        onChange={handleChange}
        required
        autoFocus
        fullWidth
        size="small"
        error={Boolean(errors.nombre)}
        helperText={errors.nombre}
        inputProps={{ maxLength: NOMBRE_MAX }}
      />
      <TextField
        name="descripcion"
        label={t("tipoBloque.form.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={4}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={
          <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <span>{errors.descripcion || t("tipoBloque.form.optional")}</span>
            <span>{`${formData.descripcion.length}/${DESCRIPCION_MAX}`}</span>
          </Box>
        }
        FormHelperTextProps={{ sx: { mx: 0 } }}
      />
    </FormModal>
  );
}

TipoBloqueForm.propTypes = {
  open: PropTypes.bool.isRequired,
  mode: PropTypes.oneOf(["create", "edit"]).isRequired,
  tipoBloque: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};
