/*=============================================================================
 Nombre del archivo : EmpresaForm.jsx
 Descripcion        : Formulario de registro y edición de empresa (HU-043.1).
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-08-16 | 0.5.0   | Jeisson Sanchez      | HU-043.1 Registrar empresa                    |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Usa FormModal y el diseño de Figma; errores   |
 |            |         |                      | por campo y sin campo de estado.              |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Formulario de registro y edición de empresas.
 * @module EmpresaForm
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Autocomplete,
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import FormModal from "@/components/common/FormModal";
import { resolveErrorText, resolveFieldErrors } from "@/components/utils/apiErrors";
import { loadEmpresaLogoUrl } from "./empresaLogo";

const IDENTIFICACION_MAX = 50;
const NOMBRE_MAX = 100;
const CORREO_MAX = 255;
const CELULAR_MAX = 13;
const CONTACTO_MAX = 255;
const DESCRIPCION_MAX = 2048;
const LOGO_MAX_SIZE = 2 * 1024 * 1024;
const LOGO_TYPE = "image/png";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CELULAR_PATTERN = /^[0-9+]*$/;

const initialData = {
  tipoIdentificacionId: "",
  identificacion: "",
  nombre: "",
  correo: "",
  celular: "",
  contacto: "",
  descripcion: "",
  personaId: "",
  personaNombre: "",
};

/**
 * Arma el nombre visible de una persona.
 * @param {Object} persona Persona del listado.
 * @returns {string}
 */
const personaLabel = (persona) => [persona?.nombre, persona?.apellido].filter(Boolean).join(" ");

/**
 * Modal para registrar o editar una empresa, con carga opcional de logo.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {function} props.setOpen Abre o cierra el modal.
 * @param {"create"|"edit"} props.formMode Modo del formulario.
 * @param {Object|null} props.selectedRow Empresa de la lista a editar.
 * @param {Array<Object>} props.personas Personas que pueden ser responsables.
 * @param {Array<Object>} props.tiposIdentificacion Tipos de identificación.
 * @param {function} props.reloadData Recarga la lista después de guardar.
 * @param {function} props.setMessage Muestra el aviso de resultado.
 * @returns {JSX.Element}
 */
export default function EmpresaForm({
  open = false,
  setOpen = () => {},
  formMode = "create",
  selectedRow = null,
  personas = [],
  tiposIdentificacion = [],
  reloadData = () => {},
  setMessage = () => {},
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const isEdit = formMode === "edit";
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState(initialData);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [currentLogo, setCurrentLogo] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const personaOptions = useMemo(
    () => personas.map((persona) => ({ id: Number(persona.id), label: personaLabel(persona) })),
    [personas]
  );
  const selectedPersona = personaOptions.find((option) => option.id === Number(formData.personaId)) ?? null;

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setErrors({});
    setServerError("");
    setLogoFile(null);
    setLogoPreview("");
    setCurrentLogo("");

    if (!isEdit || !selectedRow?.id) {
      setFormData(initialData);
      return undefined;
    }

    setFormData({ ...initialData, nombre: selectedRow.nombre ?? "" });
    axios
      .get(`/v1/empresas/${selectedRow.id}`)
      .then(({ data }) => {
        if (!active) return;
        setFormData({
          tipoIdentificacionId: data.tipoIdentificacionId ?? "",
          identificacion: data.identificacion ?? "",
          nombre: data.nombre ?? "",
          correo: data.correo ?? "",
          celular: data.celular ?? "",
          contacto: data.contacto ?? "",
          descripcion: data.descripcion ?? "",
          personaId: data.personaResponsableId ?? "",
          personaNombre: data.personaResponsableNombre ?? "",
        });
        if (data.logo) {
          loadEmpresaLogoUrl(selectedRow.id).then((url) => {
            if (active) setCurrentLogo(url);
            else if (url) URL.revokeObjectURL(url);
          });
        }
      })
      .catch((error) => {
        if (active) setServerError(resolveErrorText(error, t, "empresa.messages.loadError"));
      });

    return () => {
      active = false;
    };
  }, [isEdit, open, selectedRow]);

  useEffect(
    () => () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    },
    [logoPreview]
  );

  useEffect(
    () => () => {
      if (currentLogo) URL.revokeObjectURL(currentLogo);
    },
    [currentLogo]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== LOGO_TYPE) {
      setErrors((prev) => ({ ...prev, logo: t("empresa.form.validation.logoFormat") }));
      return;
    }
    if (file.size > LOGO_MAX_SIZE) {
      setErrors((prev) => ({ ...prev, logo: t("empresa.form.validation.logoSize") }));
      return;
    }
    setErrors((prev) => ({ ...prev, logo: undefined }));
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!isEdit && !formData.tipoIdentificacionId) next.tipoIdentificacionId = t("empresa.form.validation.typeRequired");

    const identificacion = formData.identificacion.trim();
    if (!identificacion) next.identificacion = t("empresa.form.validation.identificationRequired");
    else if (identificacion.length > IDENTIFICACION_MAX) {
      next.identificacion = t("empresa.form.validation.maxLength", { max: IDENTIFICACION_MAX });
    }

    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("empresa.form.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("empresa.form.validation.maxLength", { max: NOMBRE_MAX });

    const correo = formData.correo.trim();
    if (!correo || !EMAIL_PATTERN.test(correo)) next.correo = t("empresa.form.validation.emailInvalid");
    else if (correo.length > CORREO_MAX) next.correo = t("empresa.form.validation.maxLength", { max: CORREO_MAX });

    const celular = formData.celular.trim();
    if (!CELULAR_PATTERN.test(celular)) next.celular = t("empresa.form.validation.phoneInvalid");
    else if (celular.length > CELULAR_MAX) next.celular = t("empresa.form.validation.maxLength", { max: CELULAR_MAX });

    if (formData.contacto.trim().length > CONTACTO_MAX) {
      next.contacto = t("empresa.form.validation.maxLength", { max: CONTACTO_MAX });
    }
    if (!isEdit && !formData.personaId) next.personaId = t("empresa.form.validation.responsibleRequired");
    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("empresa.form.validation.maxLength", { max: DESCRIPCION_MAX });
    }
    if (errors.logo) next.logo = errors.logo;

    setErrors(next);
    const count = Object.keys(next).length;
    setServerError(count > 0 ? t("empresa.form.validation.requiredBanner", { count }) : "");
    return count === 0;
  };

  const conflictErrors = (error) => {
    if (error?.response?.status !== 409) return {};
    const detail = String(error.response.data?.detail ?? "").toLowerCase();
    if (detail.includes("correo")) return { correo: t("empresa.form.validation.emailTaken") };
    if (detail.includes("identificaci")) return { identificacion: t("empresa.form.validation.identificationTaken") };
    return {};
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");

    const common = {
      identificacion: formData.identificacion.trim(),
      nombre: formData.nombre.trim(),
      correo: formData.correo.trim(),
      celular: formData.celular.trim() || null,
      contacto: formData.contacto.trim() || null,
      descripcion: formData.descripcion.trim() || null,
    };
    const payload = isEdit
      ? common
      : { ...common, tipoIdentificacionId: Number(formData.tipoIdentificacionId), personaId: Number(formData.personaId) };

    let body = payload;
    let config;
    if (logoFile) {
      config = { headers: { "Content-Type": "multipart/form-data" } };
      body = new FormData();
      body.append("empresa", new Blob([JSON.stringify(payload)], { type: "application/json" }));
      body.append("logo", logoFile);
    }

    try {
      if (isEdit) {
        await axios.put(`/v1/empresas/${selectedRow.id}`, body, config);
      } else {
        await axios.post("/v1/empresas", body, config);
      }
      setMessage({
        open: true,
        severity: "success",
        text: t(isEdit ? "empresa.messages.updated" : "empresa.messages.created"),
      });
      setOpen(false);
      reloadData();
    } catch (error) {
      const fieldErrors = { ...resolveFieldErrors(error), ...conflictErrors(error) };
      setErrors(fieldErrors);
      const repeated = fieldErrors.correo || fieldErrors.identificacion;
      setServerError(
        error?.response?.status === 409 && repeated
          ? t("empresa.form.validation.repeatedBanner")
          : resolveErrorText(error, t, "empresa.messages.saveError")
      );
    } finally {
      setSaving(false);
    }
  };

  const helperSx = { fontSize: 12, lineHeight: "16px", color: tk.textSecondary };
  const rowSx = { display: "grid", gap: 2, alignItems: "start", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } };
  const counterHelper = (error, text, length, max) => (
    <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
      <span>{error || text}</span>
      <span>{`${length}/${max}`}</span>
    </Box>
  );
  const helperProps = { component: "div", sx: { mx: 0 } };
  const logoSrc = logoPreview || currentLogo;

  return (
    <FormModal
      open={open}
      onClose={() => setOpen(false)}
      onSubmit={handleSubmit}
      title={t(isEdit ? "empresa.form.editTitle" : "empresa.form.createTitle")}
      description={t(isEdit ? "empresa.form.notes.edit" : "empresa.form.notes.create")}
      saving={saving}
      errorMessage={serverError}
      maxWidth="md"
    >
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "1fr 1.4fr" } }}>
        <FormControl fullWidth size="small" required error={Boolean(errors.tipoIdentificacionId)} disabled={isEdit}>
          <InputLabel id="empresa-tipo-label">{t("empresa.form.fields.idType")}</InputLabel>
          <Select
            labelId="empresa-tipo-label"
            name="tipoIdentificacionId"
            value={formData.tipoIdentificacionId}
            label={t("empresa.form.fields.idType")}
            onChange={handleChange}
          >
            {tiposIdentificacion.map((tipo) => (
              <MenuItem key={tipo.id} value={tipo.id}>
                {tipo.nombre}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>{errors.tipoIdentificacionId || (isEdit ? t("empresa.form.helpers.onlyOnCreate") : "")}</FormHelperText>
        </FormControl>
        <TextField
          name="identificacion"
          label={t("empresa.form.fields.identification")}
          placeholder={t("empresa.form.placeholders.identification")}
          value={formData.identificacion}
          onChange={handleChange}
          required
          fullWidth
          size="small"
          error={Boolean(errors.identificacion)}
          helperText={counterHelper(errors.identificacion, "", formData.identificacion.length, IDENTIFICACION_MAX)}
          FormHelperTextProps={helperProps}
          inputProps={{ maxLength: IDENTIFICACION_MAX }}
        />
      </Box>

      <TextField
        name="nombre"
        label={t("empresa.form.fields.name")}
        placeholder={t("empresa.form.placeholders.name")}
        value={formData.nombre}
        onChange={handleChange}
        required
        fullWidth
        size="small"
        error={Boolean(errors.nombre)}
        helperText={counterHelper(errors.nombre, "", formData.nombre.length, NOMBRE_MAX)}
        FormHelperTextProps={helperProps}
        inputProps={{ maxLength: NOMBRE_MAX }}
      />

      <Box sx={rowSx}>
        <TextField
          name="correo"
          type="email"
          label={t("empresa.form.fields.email")}
          placeholder={t("empresa.form.placeholders.email")}
          value={formData.correo}
          onChange={handleChange}
          required
          fullWidth
          size="small"
          error={Boolean(errors.correo)}
          helperText={errors.correo || t("empresa.form.helpers.email")}
          inputProps={{ maxLength: CORREO_MAX }}
        />
        <TextField
          name="celular"
          label={t("empresa.form.fields.phone")}
          placeholder={t("empresa.form.placeholders.phone")}
          value={formData.celular}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.celular)}
          helperText={counterHelper(errors.celular, "", formData.celular.length, CELULAR_MAX)}
          FormHelperTextProps={helperProps}
          inputProps={{ maxLength: CELULAR_MAX, inputMode: "tel" }}
        />
      </Box>

      <Box sx={rowSx}>
        <TextField
          name="contacto"
          label={t("empresa.form.fields.contact")}
          placeholder={t("empresa.form.placeholders.contact")}
          value={formData.contacto}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.contacto)}
          helperText={errors.contacto}
          inputProps={{ maxLength: CONTACTO_MAX }}
        />
        {isEdit ? (
          <TextField
            label={t("empresa.form.fields.responsible")}
            value={formData.personaNombre}
            required
            disabled
            fullWidth
            size="small"
            helperText={t("empresa.form.helpers.onlyOnCreate")}
          />
        ) : (
          <Autocomplete
            options={personaOptions}
            value={selectedPersona}
            onChange={(event, option) => {
              setFormData((prev) => ({ ...prev, personaId: option ? option.id : "" }));
              setErrors((prev) => ({ ...prev, personaId: undefined }));
            }}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            noOptionsText={t("empresa.form.helpers.noPersonas")}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("empresa.form.fields.responsible")}
                placeholder={t("empresa.form.placeholders.responsible")}
                required
                size="small"
                error={Boolean(errors.personaId)}
                helperText={errors.personaId || t("empresa.form.helpers.responsible")}
              />
            )}
          />
        )}
      </Box>

      <TextField
        name="descripcion"
        label={t("empresa.form.fields.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={3}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={counterHelper(
          errors.descripcion,
          t("empresa.form.helpers.optional"),
          formData.descripcion.length,
          DESCRIPCION_MAX
        )}
        FormHelperTextProps={helperProps}
      />

      <Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            p: 2,
            border: `1px dashed ${errors.logo ? theme.palette.error.main : tk.borderStrong}`,
            borderRadius: `${tk.radius.md}px`,
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              overflow: "hidden",
              borderRadius: `${tk.radius.md}px`,
              bgcolor: tk.brandSoft,
              color: tk.brandPrimary,
            }}
          >
            {logoSrc ? (
              <Box
                component="img"
                src={logoSrc}
                alt={t("empresa.form.logoAlt")}
                sx={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            ) : (
              <BusinessOutlinedIcon />
            )}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 500, color: tk.textPrimary }}>
              {t("empresa.form.fields.logo")}
            </Typography>
            <Typography sx={helperSx}>{logoFile ? logoFile.name : t("empresa.form.helpers.logo")}</Typography>
          </Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<FileUploadOutlinedIcon />}
            onClick={() => fileInputRef.current?.click()}
          >
            {t("empresa.form.actions.uploadLogo")}
          </Button>
          <input ref={fileInputRef} type="file" accept={LOGO_TYPE} hidden onChange={handleLogoChange} />
        </Box>
        {errors.logo ? <FormHelperText error>{errors.logo}</FormHelperText> : null}
      </Box>
    </FormModal>
  );
}

EmpresaForm.propTypes = {
  open: PropTypes.bool,
  setOpen: PropTypes.func,
  formMode: PropTypes.oneOf(["create", "edit"]),
  selectedRow: PropTypes.object,
  personas: PropTypes.array,
  tiposIdentificacion: PropTypes.array,
  reloadData: PropTypes.func,
  setMessage: PropTypes.func,
};
