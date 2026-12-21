/*=============================================================================
 Nombre del archivo : TipoSedeForm.jsx
 Descripcion        : Formulario modal del modulo de tipo de sede.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de tipo de  |
 |            |         |                      | sede.                                         |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Usa FormModal; sin campo de estado (RF-048).  |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Formulario de creación y edición de tipos de sede.
 * @module TipoSedeForm
 */
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Box, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import FormModal from "@/components/common/FormModal";
import { resolveErrorText, resolveFieldErrors } from "@/components/utils/apiErrors";
import { DESCRIPCION_MAX, ESTADO_ACTIVO, INVALID_CHARS, NOMBRE_MAX } from "./tipoSedeUtils";

const initialData = { nombre: "", descripcion: "" };

/**
 * Modal para agregar o editar un tipo de sede.
 * Al crear envía `estadoId: 1`; al editar reenvía el estado actual.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {"create"|"edit"} props.mode Modo del formulario.
 * @param {Object|null} props.tipoSede Tipo a editar.
 * @param {function} props.onClose Cierra el modal sin guardar.
 * @param {function} props.onSaved Recibe el mensaje de éxito después de guardar.
 * @returns {JSX.Element}
 */
export default function TipoSedeForm({ open, mode, tipoSede, onClose, onSaved }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;
    setFormData(
      isEdit && tipoSede
        ? { nombre: tipoSede.nombre ?? "", descripcion: tipoSede.descripcion ?? "" }
        : initialData
    );
    setErrors({});
    setServerError("");
  }, [open, isEdit, tipoSede]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("tipoSede.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("tipoSede.validation.nameMax", { max: NOMBRE_MAX });
    else if (INVALID_CHARS.test(nombre)) next.nombre = t("tipoSede.validation.invalidChars");
    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("tipoSede.validation.descriptionMax", { max: DESCRIPCION_MAX });
    } else if (INVALID_CHARS.test(formData.descripcion)) {
      next.descripcion = t("tipoSede.validation.invalidChars");
    }
    setErrors(next);
    setServerError(next.nombre && !nombre ? t("tipoSede.validation.requiredBanner") : "");
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");
    const payload = {
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion.trim() || null,
      estadoId: isEdit ? tipoSede?.estadoId ?? ESTADO_ACTIVO : ESTADO_ACTIVO,
    };
    try {
      if (isEdit) {
        await axios.put(`/v1/tipo_sede/${tipoSede.id}`, payload);
      } else {
        await axios.post("/v1/tipo_sede", payload);
      }
      onSaved(t(isEdit ? "tipoSede.messages.updated" : "tipoSede.messages.created"));
    } catch (error) {
      const fieldErrors = resolveFieldErrors(error);
      setErrors({ nombre: fieldErrors.nombre, descripcion: fieldErrors.descripcion });
      setServerError(resolveErrorText(error, t, "tipoSede.messages.genericError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={t(isEdit ? "tipoSede.form.editTitle" : "tipoSede.form.createTitle")}
      saving={saving}
      errorMessage={serverError}
    >
      <TextField
        name="nombre"
        label={t("tipoSede.form.name")}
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
        label={t("tipoSede.form.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={4}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={
          <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <span>{errors.descripcion || t("tipoSede.form.optional")}</span>
            <span>{`${formData.descripcion.length}/${DESCRIPCION_MAX}`}</span>
          </Box>
        }
        FormHelperTextProps={{ sx: { mx: 0 } }}
      />
    </FormModal>
  );
}

TipoSedeForm.propTypes = {
  open: PropTypes.bool.isRequired,
  mode: PropTypes.oneOf(["create", "edit"]).isRequired,
  tipoSede: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};
