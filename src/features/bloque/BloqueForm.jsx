/*=============================================================================
 Nombre del archivo : BloqueForm.jsx
 Descripcion        : Formulario modal del modulo de bloques.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de bloque.  |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Usa FormModal y el diseño de Figma; sin campo |
 |            |         |                      | de estado; conserva geolocalización al editar.|
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Formulario de creación y edición de bloques.
 * @module BloqueForm
 */
import React, { useEffect, useMemo, useState } from "react";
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
import MyLocationOutlinedIcon from "@mui/icons-material/MyLocationOutlined";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import FormModal from "@/components/common/FormModal";
import { resolveErrorText, resolveFieldErrors } from "@/components/utils/apiErrors";
import {
  cleanCoordinate,
  getCurrentCoordinates,
  joinCoordinates,
  splitCoordinates,
  validateCoordinates,
} from "@/components/utils/coordinates";

const ESTADO_ACTIVO = 1;
const NOMBRE_MAX = 100;
const DIRECCION_MAX = 255;
const DESCRIPCION_MAX = 255;
const INVALID_CHARS = /[<>"'`;{}[\]\\]/;

const toId = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : "";
};

const initialData = {
  id: null,
  sedeId: "",
  nombre: "",
  tipoBloqueId: "",
  numeroPisos: "1",
  direccion: "",
  latitud: "",
  longitud: "",
  descripcion: "",
  geolocalizacion: null,
  estadoId: ESTADO_ACTIVO,
};

/**
 * Modal para agregar o editar un bloque.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {function} props.setOpen Abre o cierra el modal.
 * @param {"create"|"edit"} props.formMode Modo del formulario.
 * @param {Object|null} props.selectedRow Bloque de la lista a editar.
 * @param {number|string} [props.initialSedeId] Sede del filtro aplicado, para prellenar al crear.
 * @param {Array<Object>} props.sedes Sedes de la empresa.
 * @param {Array<Object>} props.tiposBloque Tipos de bloque de la empresa.
 * @param {function} props.reloadData Recarga la lista después de guardar.
 * @param {function} props.setMessage Muestra el aviso de resultado.
 * @param {Object} props.authHeaders Cabeceras de autenticación.
 * @returns {JSX.Element}
 */
export default function BloqueForm({
  open = false,
  setOpen = () => {},
  formMode = "create",
  selectedRow = null,
  initialSedeId = "",
  sedes = [],
  tiposBloque = [],
  reloadData = () => {},
  setMessage = () => {},
  authHeaders = {},
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const isEdit = formMode === "edit";
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);

  const sedeOptions = useMemo(
    () =>
      sedes
        .filter((sede) => Number(sede.estadoId) === ESTADO_ACTIVO || Number(sede.id) === Number(formData.sedeId))
        .map((sede) => ({
          id: Number(sede.id),
          nombre: sede.nombre ?? "",
          detalle: [sede.tipoSedeNombre, [sede.municipioNombre, sede.departamentoNombre].filter(Boolean).join(", ")]
            .filter(Boolean)
            .join(" · "),
        })),
    [sedes, formData.sedeId]
  );

  const tipoOptions = useMemo(
    () =>
      tiposBloque.filter(
        (tipo) => Number(tipo.estadoId) === ESTADO_ACTIVO || Number(tipo.id) === Number(formData.tipoBloqueId)
      ),
    [tiposBloque, formData.tipoBloqueId]
  );

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setErrors({});
    setServerError("");

    if (!isEdit || !selectedRow?.id) {
      setFormData({ ...initialData, sedeId: toId(initialSedeId) });
      return undefined;
    }

    axios
      .get(`/v1/bloque/${selectedRow.id}`, authHeaders)
      .then(({ data }) => {
        if (!active) return;
        const coords = splitCoordinates(data.coordenadas);
        setFormData({
          id: toId(data.id ?? selectedRow.id),
          sedeId: toId(data.sedeId),
          nombre: data.nombre ?? "",
          tipoBloqueId: toId(data.tipoBloqueId),
          numeroPisos: data.numeroPisos != null ? String(data.numeroPisos) : "",
          direccion: data.direccion ?? "",
          latitud: coords.latitud,
          longitud: coords.longitud,
          descripcion: data.descripcion ?? "",
          geolocalizacion: data.geolocalizacion ?? null,
          estadoId: toId(data.estadoId) || ESTADO_ACTIVO,
        });
      })
      .catch((error) => {
        if (active) setServerError(resolveErrorText(error, t, "bloque.messages.loadError"));
      });

    return () => {
      active = false;
    };
  }, [authHeaders, initialSedeId, isEdit, open, selectedRow]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (name === "tipoBloqueId") {
      setFormData((prev) => ({ ...prev, tipoBloqueId: toId(value) }));
      return;
    }
    if (name === "numeroPisos") {
      setFormData((prev) => ({ ...prev, numeroPisos: value.replace(/[^0-9]/g, "") }));
      return;
    }
    if (name === "latitud" || name === "longitud") {
      setFormData((prev) => ({ ...prev, [name]: cleanCoordinate(value) }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUseLocation = async () => {
    setLocating(true);
    try {
      const coords = await getCurrentCoordinates();
      setFormData((prev) => ({ ...prev, ...coords }));
      setErrors((prev) => ({ ...prev, latitud: undefined, longitud: undefined }));
    } catch {
      setServerError(t("bloque.form.validation.locationUnavailable"));
    } finally {
      setLocating(false);
    }
  };

  const validate = () => {
    const next = {};
    if (!formData.sedeId) next.sedeId = t("bloque.form.validation.sedeRequired");

    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("bloque.form.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("bloque.form.validation.nameMax", { max: NOMBRE_MAX });
    else if (INVALID_CHARS.test(nombre)) next.nombre = t("bloque.form.validation.invalidChars");

    if (!formData.tipoBloqueId) next.tipoBloqueId = t("bloque.form.validation.typeRequired");
    if (!(Number(formData.numeroPisos) >= 1)) next.numeroPisos = t("bloque.form.validation.floorsMin");

    const direccion = formData.direccion.trim();
    if (direccion.length > DIRECCION_MAX) {
      next.direccion = t("bloque.form.validation.addressMax", { max: DIRECCION_MAX });
    } else if (INVALID_CHARS.test(direccion)) next.direccion = t("bloque.form.validation.invalidChars");

    Object.assign(
      next,
      validateCoordinates(formData.latitud, formData.longitud, {
        both: t("bloque.form.validation.coordinatesBoth"),
        latitude: t("bloque.form.validation.latitudeRange"),
        longitude: t("bloque.form.validation.longitudeRange"),
      })
    );

    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("bloque.form.validation.descriptionMax", { max: DESCRIPCION_MAX });
    } else if (INVALID_CHARS.test(formData.descripcion)) {
      next.descripcion = t("bloque.form.validation.invalidChars");
    }

    setErrors(next);
    const count = Object.keys(next).length;
    setServerError(count > 0 ? t("bloque.form.validation.requiredBanner", { count }) : "");
    return count === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");

    const payload = {
      sedeId: Number(formData.sedeId),
      tipoBloqueId: Number(formData.tipoBloqueId),
      nombre: formData.nombre.trim(),
      numeroPisos: Number(formData.numeroPisos),
      direccion: formData.direccion.trim() || null,
      coordenadas: joinCoordinates(formData.latitud, formData.longitud),
      geolocalizacion: formData.geolocalizacion || null,
      descripcion: formData.descripcion.trim() || null,
      estadoId: isEdit ? Number(formData.estadoId) : ESTADO_ACTIVO,
    };

    try {
      if (isEdit && formData.id) {
        await axios.put(`/v1/bloque/${formData.id}`, { id: Number(formData.id), ...payload }, authHeaders);
      } else {
        await axios.post("/v1/bloque", payload, authHeaders);
      }
      setMessage({
        open: true,
        severity: "success",
        text: t(isEdit ? "bloque.messages.updateSuccess" : "bloque.messages.createSuccess"),
      });
      setOpen(false);
      reloadData();
    } catch (error) {
      setErrors(resolveFieldErrors(error));
      setServerError(resolveErrorText(error, t, "bloque.messages.saveError"));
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
    color: tk.textSecondary,
  };
  const helperSx = { fontSize: 12, lineHeight: "16px", color: tk.textSecondary };
  const rowSx = { display: "grid", gap: 2, alignItems: "start" };
  const selectedSede = sedeOptions.find((option) => option.id === Number(formData.sedeId)) ?? null;

  return (
    <FormModal
      open={open}
      onClose={() => setOpen(false)}
      onSubmit={handleSubmit}
      title={t(isEdit ? "bloque.form.editTitle" : "bloque.form.createTitle")}
      saving={saving}
      errorMessage={serverError}
      maxWidth="md"
    >
      <Box>
        <Typography sx={sectionTitleSx}>{t("bloque.form.sections.where")}</Typography>
        <Typography sx={{ ...helperSx, mt: 0.5 }}>{t("bloque.form.helpers.where")}</Typography>
      </Box>
      <Autocomplete
        options={sedeOptions}
        value={selectedSede}
        onChange={(event, option) => {
          setFormData((prev) => ({ ...prev, sedeId: option ? option.id : "" }));
          setErrors((prev) => ({ ...prev, sedeId: undefined }));
        }}
        getOptionLabel={(option) => option.nombre}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        noOptionsText={t("bloque.form.helpers.noSedes")}
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            <Box>
              <Typography sx={{ fontSize: 14 }}>{option.nombre}</Typography>
              {option.detalle ? <Typography sx={helperSx}>{option.detalle}</Typography> : null}
            </Box>
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label={t("bloque.form.fields.sede")}
            placeholder={t("bloque.form.placeholders.sede")}
            required
            size="small"
            error={Boolean(errors.sedeId)}
            helperText={errors.sedeId}
          />
        )}
      />

      <Typography sx={sectionTitleSx}>{t("bloque.form.sections.data")}</Typography>
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        <TextField
          name="nombre"
          label={t("bloque.form.fields.name")}
          placeholder={t("bloque.form.placeholders.name")}
          value={formData.nombre}
          onChange={handleChange}
          required
          fullWidth
          size="small"
          error={Boolean(errors.nombre)}
          helperText={errors.nombre}
          inputProps={{ maxLength: NOMBRE_MAX }}
        />
        <FormControl fullWidth size="small" required error={Boolean(errors.tipoBloqueId)}>
          <InputLabel id="bloque-tipo-label">{t("bloque.form.fields.type")}</InputLabel>
          <Select
            labelId="bloque-tipo-label"
            name="tipoBloqueId"
            value={formData.tipoBloqueId}
            label={t("bloque.form.fields.type")}
            onChange={handleChange}
          >
            {tipoOptions.map((tipo) => (
              <MenuItem key={tipo.id} value={Number(tipo.id)}>
                {tipo.nombre}
              </MenuItem>
            ))}
          </Select>
          {errors.tipoBloqueId ? <FormHelperText>{errors.tipoBloqueId}</FormHelperText> : null}
        </FormControl>
      </Box>
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "1fr 3fr" } }}>
        <TextField
          name="numeroPisos"
          label={t("bloque.form.fields.floors")}
          value={formData.numeroPisos}
          onChange={handleChange}
          required
          fullWidth
          size="small"
          error={Boolean(errors.numeroPisos)}
          helperText={errors.numeroPisos || t("bloque.form.helpers.floors")}
          inputProps={{ inputMode: "numeric" }}
        />
        <TextField
          name="direccion"
          label={t("bloque.form.fields.address")}
          placeholder={t("bloque.form.placeholders.address")}
          value={formData.direccion}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.direccion)}
          helperText={errors.direccion}
          inputProps={{ maxLength: DIRECCION_MAX }}
        />
      </Box>
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr auto" } }}>
        <TextField
          name="latitud"
          label={t("bloque.form.fields.latitude")}
          placeholder={t("bloque.form.placeholders.latitude")}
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
          label={t("bloque.form.fields.longitude")}
          placeholder={t("bloque.form.placeholders.longitude")}
          value={formData.longitud}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.longitud)}
          helperText={errors.longitud}
          inputProps={{ inputMode: "decimal" }}
        />
        <Button variant="outlined" startIcon={<MyLocationOutlinedIcon />} onClick={handleUseLocation} disabled={locating}>
          {t("bloque.form.actions.useLocation")}
        </Button>
      </Box>
      <Typography sx={{ ...helperSx, mt: -1 }}>{t("bloque.form.helpers.coordinates")}</Typography>

      <TextField
        name="descripcion"
        label={t("bloque.form.fields.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={3}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={
          <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <span>{errors.descripcion || t("bloque.form.helpers.optional")}</span>
            <span>{`${formData.descripcion.length}/${DESCRIPCION_MAX}`}</span>
          </Box>
        }
        FormHelperTextProps={{ sx: { mx: 0 } }}
      />
    </FormModal>
  );
}

BloqueForm.propTypes = {
  open: PropTypes.bool,
  setOpen: PropTypes.func,
  formMode: PropTypes.oneOf(["create", "edit"]),
  selectedRow: PropTypes.object,
  initialSedeId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  sedes: PropTypes.array,
  tiposBloque: PropTypes.array,
  reloadData: PropTypes.func,
  setMessage: PropTypes.func,
  authHeaders: PropTypes.object,
};
