/*=============================================================================
 Nombre del archivo : SedeForm.jsx
 Descripcion        : Formulario de creacion y edicion de sedes.
===============================================================================
 CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Versión |      Autor           | Descripción del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra el      |
|            |         |                      | formulario de sede.         |
| 2026-10-23 | 0.4.0   | Cesar Medina         | Migra cascada geografica a  |
|            |         |                      | endpoints items compatibles |
|            |         |                      | con Administrador Empresa.  |
| 2026-10-09 | 0.4.0   | Cesar Medina         | Corrige validacion de       |
|            |         |                      | municipio usando la cascada |
|            |         |                      | filtrada por departamento.  |
| 2026-09-21 | 0.4.0   | Cesar Medina         | Agrega cascada geografica   |
|            |         |                      | pais/departamento/municipio |
|            |         |                      | y validaciones de coherencia|
|            |         |                      | con i18n.                   |
| 2026-12-20 | 0.4.0   | Laura Nossa          | Usa FormModal y el diseño   |
|            |         |                      | de Figma; sin campo de      |
|            |         |                      | estado; conserva dirección  |
|            |         |                      | y geolocalización al editar.|
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Formulario de creación y edición de sedes.
 * @module SedeForm
 */
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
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
import MyLocationOutlinedIcon from "@mui/icons-material/MyLocationOutlined";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import FormModal from "@/components/common/FormModal";
import { resolveErrorText, resolveFieldErrors } from "@/components/utils/apiErrors";

const ESTADO_ACTIVO = 1;
const NOMBRE_MAX = 100;
const DIRECCION_MAX = 100;
const DESCRIPCION_MAX = 255;
const COMUNAS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
const PAIS_POR_DEFECTO = "colombia";
const INVALID_CHARS = /[<>"'`;{}[\]\\]/;

const asArray = (payload) => (Array.isArray(payload) ? payload : payload?.content ?? []);
const toId = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : "";
};
const toOptions = (payload) =>
  asArray(payload).map((item) => ({ id: Number(item.id), nombre: item.name ?? item.nombre ?? String(item.id) }));

/**
 * Separa el texto "lat, lon" que guarda el backend en dos campos.
 * @param {string} value Coordenadas guardadas.
 * @returns {{latitud: string, longitud: string}}
 */
const splitCoordinates = (value) => {
  const parts = String(value ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  return parts.length === 2 ? { latitud: parts[0], longitud: parts[1] } : { latitud: "", longitud: "" };
};

const initialData = {
  id: null,
  nombre: "",
  tipoSedeId: "",
  grupoId: "",
  area: "",
  paisId: "",
  deptoId: "",
  municipioId: "",
  direccion: "",
  comuna: "",
  latitud: "",
  longitud: "",
  descripcion: "",
  geolocalizacion: null,
  estadoId: ESTADO_ACTIVO,
};

/**
 * Modal para agregar o editar una sede, con la cascada país, departamento y municipio.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {function} props.setOpen Abre o cierra el modal.
 * @param {"create"|"edit"} props.formMode Modo del formulario.
 * @param {Object|null} props.selectedRow Sede de la lista a editar.
 * @param {Array<Object>} props.grupos Grupos para el selector.
 * @param {Array<Object>} props.tiposSede Tipos de sede para el selector.
 * @param {function} props.reloadData Recarga la lista después de guardar.
 * @param {function} props.setMessage Muestra el aviso de resultado.
 * @param {Object} props.authHeaders Cabeceras de autenticación.
 * @returns {JSX.Element}
 */
export default function SedeForm({
  open = false,
  setOpen = () => {},
  formMode = "create",
  selectedRow = null,
  grupos = [],
  tiposSede = [],
  reloadData = () => {},
  setMessage = () => {},
  authHeaders = {},
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isEdit = formMode === "edit";
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [paisesOpts, setPaisesOpts] = useState([]);
  const [departamentosOpts, setDepartamentosOpts] = useState([]);
  const [municipiosOpts, setMunicipiosOpts] = useState([]);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;

    const loadInitialData = async () => {
      setErrors({});
      setServerError("");
      try {
        const [paisesRes, detalleRes] = await Promise.all([
          axios.get("/v1/items/pais/0", authHeaders),
          isEdit && selectedRow?.id ? axios.get(`/v1/sede/${selectedRow.id}`, authHeaders) : Promise.resolve(null),
        ]);
        if (!active) return;

        const paises = toOptions(paisesRes.data);
        setPaisesOpts(paises);
        setDepartamentosOpts([]);
        setMunicipiosOpts([]);

        if (isEdit && selectedRow) {
          const detalle = detalleRes?.data ?? {};
          const coords = splitCoordinates(detalle.coordenadas ?? selectedRow.coordenadas);
          setFormData({
            id: toId(selectedRow.id),
            nombre: detalle.nombre ?? selectedRow.nombre ?? "",
            tipoSedeId: toId(detalle.tipoSedeId ?? selectedRow.tipoSedeId),
            grupoId: toId(detalle.grupoId ?? selectedRow.grupoId),
            area: detalle.area ?? selectedRow.area ?? "",
            paisId: toId(selectedRow.paisId),
            deptoId: toId(selectedRow.deptoId ?? selectedRow.departamentoId),
            municipioId: toId(detalle.municipioId ?? selectedRow.municipioId),
            direccion: detalle.direccion ?? "",
            comuna: COMUNAS.includes(String(detalle.comuna ?? "")) ? String(detalle.comuna) : "",
            latitud: coords.latitud,
            longitud: coords.longitud,
            descripcion: detalle.descripcion ?? selectedRow.descripcion ?? "",
            geolocalizacion: detalle.geolocalizacion ?? selectedRow.geolocalizacion ?? null,
            estadoId: toId(detalle.estadoId ?? selectedRow.estadoId) || ESTADO_ACTIVO,
          });
          return;
        }

        const paisPorDefecto = paises.find((pais) => pais.nombre.trim().toLowerCase() === PAIS_POR_DEFECTO);
        setFormData({ ...initialData, paisId: paisPorDefecto?.id ?? "" });
      } catch (error) {
        if (!active) return;
        setServerError(resolveErrorText(error, t, "sede.messages.loadError"));
      }
    };

    loadInitialData();
    return () => {
      active = false;
    };
  }, [authHeaders, isEdit, open, selectedRow, t]);

  useEffect(() => {
    if (!open || !formData.paisId) {
      setDepartamentosOpts([]);
      return undefined;
    }
    let active = true;
    axios
      .get(`/v1/items/departamento/${Number(formData.paisId)}`, authHeaders)
      .then((response) => {
        if (active) setDepartamentosOpts(toOptions(response.data));
      })
      .catch(() => {
        if (active) setDepartamentosOpts([]);
      });
    return () => {
      active = false;
    };
  }, [authHeaders, formData.paisId, open]);

  useEffect(() => {
    if (!open || !formData.deptoId) {
      setMunicipiosOpts([]);
      return undefined;
    }
    let active = true;
    axios
      .get(`/v1/items/municipio/${Number(formData.deptoId)}`, authHeaders)
      .then((response) => {
        if (active) setMunicipiosOpts(toOptions(response.data));
      })
      .catch(() => {
        if (active) setMunicipiosOpts([]);
      });
    return () => {
      active = false;
    };
  }, [authHeaders, formData.deptoId, open]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrors((prev) => ({ ...prev, [name]: undefined }));

    if (name === "paisId") {
      setFormData((prev) => ({ ...prev, paisId: toId(value), deptoId: "", municipioId: "" }));
      return;
    }
    if (name === "deptoId") {
      setFormData((prev) => ({ ...prev, deptoId: toId(value), municipioId: "" }));
      return;
    }
    if (["tipoSedeId", "grupoId", "municipioId"].includes(name)) {
      setFormData((prev) => ({ ...prev, [name]: toId(value) }));
      return;
    }
    if (name === "area") {
      setFormData((prev) => ({ ...prev, area: value.replace(/[^0-9.]/g, "") }));
      return;
    }
    if (name === "latitud" || name === "longitud") {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/[^0-9.-]/g, "") }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setServerError(t("sede.form.validation.locationUnavailable"));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setFormData((prev) => ({
          ...prev,
          latitud: coords.latitude.toFixed(5),
          longitud: coords.longitude.toFixed(5),
        }));
        setErrors((prev) => ({ ...prev, latitud: undefined, longitud: undefined }));
        setLocating(false);
      },
      () => {
        setServerError(t("sede.form.validation.locationUnavailable"));
        setLocating(false);
      }
    );
  };

  const validate = () => {
    const next = {};
    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("sede.form.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("sede.form.validation.nameMax", { max: NOMBRE_MAX });
    else if (INVALID_CHARS.test(nombre)) next.nombre = t("sede.form.validation.invalidChars");

    if (!formData.tipoSedeId) next.tipoSedeId = t("sede.form.validation.typeRequired");
    if (!formData.grupoId) next.grupoId = t("sede.form.validation.groupRequired");
    if (formData.area !== "" && !(Number(formData.area) > 0)) {
      next.area = t("sede.form.validation.areaPositive");
    }
    if (!formData.paisId) next.paisId = t("sede.form.validation.countryRequired");
    if (!formData.deptoId) next.deptoId = t("sede.form.validation.departmentRequired");
    if (!formData.municipioId) next.municipioId = t("sede.form.validation.municipalityRequired");

    const direccion = formData.direccion.trim();
    if (!direccion) next.direccion = t("sede.form.validation.addressRequired");
    else if (direccion.length > DIRECCION_MAX) {
      next.direccion = t("sede.form.validation.addressMax", { max: DIRECCION_MAX });
    } else if (INVALID_CHARS.test(direccion)) next.direccion = t("sede.form.validation.invalidChars");

    const hasLat = formData.latitud !== "";
    const hasLon = formData.longitud !== "";
    if (hasLat !== hasLon) {
      next[hasLat ? "longitud" : "latitud"] = t("sede.form.validation.coordinatesBoth");
    } else if (hasLat) {
      const lat = Number(formData.latitud);
      const lon = Number(formData.longitud);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) next.latitud = t("sede.form.validation.latitudeRange");
      if (!Number.isFinite(lon) || lon < -180 || lon > 180) next.longitud = t("sede.form.validation.longitudeRange");
    }

    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("sede.form.validation.descriptionMax", { max: DESCRIPCION_MAX });
    } else if (INVALID_CHARS.test(formData.descripcion)) {
      next.descripcion = t("sede.form.validation.invalidChars");
    }

    setErrors(next);
    const count = Object.keys(next).length;
    setServerError(count > 0 ? t("sede.form.validation.requiredBanner", { count }) : "");
    return count === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");

    const payload = {
      grupoId: Number(formData.grupoId),
      tipoSedeId: Number(formData.tipoSedeId),
      nombre: formData.nombre.trim(),
      municipioId: Number(formData.municipioId),
      direccion: formData.direccion.trim(),
      geolocalizacion: formData.geolocalizacion || null,
      coordenadas: formData.latitud !== "" ? `${formData.latitud}, ${formData.longitud}` : null,
      area: formData.area === "" ? null : Number(formData.area),
      comuna: formData.comuna || null,
      descripcion: formData.descripcion.trim() || null,
      estadoId: isEdit ? Number(formData.estadoId) : ESTADO_ACTIVO,
    };

    try {
      if (isEdit && formData.id) {
        await axios.put(`/v1/sede/${formData.id}`, { id: Number(formData.id), ...payload }, authHeaders);
      } else {
        await axios.post("/v1/sede", payload, authHeaders);
      }
      setMessage({
        open: true,
        severity: "success",
        text: t(isEdit ? "sede.messages.updateSuccess" : "sede.messages.createSuccess"),
      });
      setOpen(false);
      reloadData();
    } catch (error) {
      setErrors(resolveFieldErrors(error));
      setServerError(resolveErrorText(error, t, "sede.messages.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const sectionTitleSx = {
    fontSize: 12,
    fontWeight: 600,
    lineHeight: "16px",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: theme.tokens.textSecondary,
  };
  const rowSx = { display: "grid", gap: 2, alignItems: "start" };

  const renderSelect = (name, label, options, { required = false, disabled = false, helper, emptyLabel } = {}) => (
    <FormControl fullWidth size="small" error={Boolean(errors[name])} disabled={disabled} required={required}>
      <InputLabel id={`sede-${name}-label`}>{label}</InputLabel>
      <Select labelId={`sede-${name}-label`} name={name} value={formData[name] ?? ""} label={label} onChange={handleChange}>
        {emptyLabel ? <MenuItem value="">{emptyLabel}</MenuItem> : null}
        {options.map((option) => (
          <MenuItem key={option.id} value={option.id}>
            {option.nombre}
          </MenuItem>
        ))}
      </Select>
      {errors[name] || helper ? <FormHelperText>{errors[name] || helper}</FormHelperText> : null}
    </FormControl>
  );

  return (
    <FormModal
      open={open}
      onClose={() => setOpen(false)}
      onSubmit={handleSubmit}
      title={t(isEdit ? "sede.form.editTitle" : "sede.form.createTitle")}
      saving={saving}
      errorMessage={serverError}
      maxWidth="md"
    >
      <Typography sx={sectionTitleSx}>{t("sede.form.sections.data")}</Typography>
      <TextField
        name="nombre"
        label={t("sede.form.fields.name")}
        placeholder={t("sede.form.placeholders.name")}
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
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" } }}>
        {renderSelect("tipoSedeId", t("sede.form.fields.type"), tiposSede, { required: true })}
        <TextField
          name="area"
          label={t("sede.form.fields.area")}
          placeholder={t("sede.form.placeholders.area")}
          value={formData.area}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.area)}
          helperText={errors.area || t("sede.form.helpers.area")}
          inputProps={{ inputMode: "decimal" }}
        />
      </Box>
      {renderSelect("grupoId", t("sede.form.fields.group"), grupos, { required: true })}

      <Box>
        <Typography sx={sectionTitleSx}>{t("sede.form.sections.location")}</Typography>
        <Typography sx={{ fontSize: 12, lineHeight: "16px", color: theme.tokens.textSecondary, mt: 0.5 }}>
          {t("sede.form.helpers.cascade")}
        </Typography>
      </Box>
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" } }}>
        {renderSelect("paisId", t("sede.form.fields.country"), paisesOpts, { required: true })}
        {renderSelect("deptoId", t("sede.form.fields.department"), departamentosOpts, {
          required: true,
          disabled: !formData.paisId,
        })}
        {renderSelect("municipioId", t("sede.form.fields.municipality"), municipiosOpts, {
          required: true,
          disabled: !formData.deptoId,
          helper: !formData.deptoId ? t("sede.form.helpers.municipality") : undefined,
        })}
      </Box>
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" } }}>
        <TextField
          name="direccion"
          label={t("sede.form.fields.address")}
          placeholder={t("sede.form.placeholders.address")}
          value={formData.direccion}
          onChange={handleChange}
          required
          fullWidth
          size="small"
          error={Boolean(errors.direccion)}
          helperText={errors.direccion}
          inputProps={{ maxLength: DIRECCION_MAX }}
        />
        {renderSelect(
          "comuna",
          t("sede.form.fields.commune"),
          COMUNAS.map((comuna) => ({ id: comuna, nombre: comuna })),
          { helper: t("sede.form.helpers.commune"), emptyLabel: t("sede.form.placeholders.commune") }
        )}
      </Box>
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr auto" } }}>
        <TextField
          name="latitud"
          label={t("sede.form.fields.latitude")}
          placeholder={t("sede.form.placeholders.latitude")}
          value={formData.latitud}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.latitud)}
          helperText={errors.latitud}
          inputProps={{ inputMode: "decimal" }}
        />
        <TextField
          name="longitud"
          label={t("sede.form.fields.longitude")}
          placeholder={t("sede.form.placeholders.longitude")}
          value={formData.longitud}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.longitud)}
          helperText={errors.longitud}
          inputProps={{ inputMode: "decimal" }}
        />
        <Button variant="outlined" startIcon={<MyLocationOutlinedIcon />} onClick={handleUseLocation} disabled={locating}>
          {t("sede.form.actions.useLocation")}
        </Button>
      </Box>
      <Typography sx={{ fontSize: 12, lineHeight: "16px", color: theme.tokens.textSecondary, mt: -1 }}>
        {t("sede.form.helpers.coordinates")}
      </Typography>

      <TextField
        name="descripcion"
        label={t("sede.form.fields.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={3}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={
          <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <span>{errors.descripcion || t("sede.form.helpers.optional")}</span>
            <span>{`${formData.descripcion.length}/${DESCRIPCION_MAX}`}</span>
          </Box>
        }
        FormHelperTextProps={{ sx: { mx: 0 } }}
      />
    </FormModal>
  );
}

SedeForm.propTypes = {
  open: PropTypes.bool,
  setOpen: PropTypes.func,
  formMode: PropTypes.oneOf(["create", "edit"]),
  selectedRow: PropTypes.object,
  grupos: PropTypes.array,
  tiposSede: PropTypes.array,
  reloadData: PropTypes.func,
  setMessage: PropTypes.func,
  authHeaders: PropTypes.object,
};
