/*=============================================================================
 Nombre del archivo : EspacioForm.jsx
 Descripcion        : Formulario modal del modulo de espacios.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-04 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de espacio. |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Usa FormModal y el diseño de Figma; sede y    |
 |            |         |                      | bloque en cascada; sin campo de estado.       |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Formulario de creación y edición de espacios.
 * @module EspacioForm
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
const DIRECCION_MAX = 100;
const DESCRIPCION_MAX = 255;
const INVALID_CHARS = /[<>"'`;{}[\]\\]/;

const toId = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : "";
};

const initialData = {
  id: null,
  sedeId: "",
  bloqueId: "",
  nombre: "",
  tipoEspacioId: "",
  direccion: "",
  latitud: "",
  longitud: "",
  descripcion: "",
  geolocalizacion: null,
  estadoId: ESTADO_ACTIVO,
};

/**
 * Modal para agregar o editar un espacio, con la cascada sede y bloque.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {function} props.setOpen Abre o cierra el modal.
 * @param {"create"|"edit"} props.formMode Modo del formulario.
 * @param {Object|null} props.selectedRow Espacio de la lista a editar.
 * @param {number|string} [props.initialSedeId] Sede del filtro aplicado, para prellenar al crear.
 * @param {number|string} [props.initialBloqueId] Bloque del filtro aplicado, para prellenar al crear.
 * @param {Array<Object>} props.sedes Sedes de la empresa.
 * @param {Array<Object>} props.bloques Bloques de la empresa.
 * @param {Array<Object>} props.tiposEspacio Tipos de espacio de la empresa.
 * @param {function} props.reloadData Recarga la lista después de guardar.
 * @param {function} props.setMessage Muestra el aviso de resultado.
 * @param {Object} props.authHeaders Cabeceras de autenticación.
 * @returns {JSX.Element}
 */
export default function EspacioForm({
  open = false,
  setOpen = () => {},
  formMode = "create",
  selectedRow = null,
  initialSedeId = "",
  initialBloqueId = "",
  sedes = [],
  bloques = [],
  tiposEspacio = [],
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
          detalle: [[sede.municipioNombre, sede.departamentoNombre].filter(Boolean).join(", "), sede.tipoSedeNombre]
            .filter(Boolean)
            .join(" · "),
        })),
    [sedes, formData.sedeId]
  );

  const bloqueOptions = useMemo(
    () =>
      bloques.filter(
        (bloque) =>
          Number(bloque.sedeId) === Number(formData.sedeId) &&
          (Number(bloque.estadoId) === ESTADO_ACTIVO || Number(bloque.id) === Number(formData.bloqueId))
      ),
    [bloques, formData.sedeId, formData.bloqueId]
  );

  const tipoOptions = useMemo(
    () =>
      tiposEspacio.filter(
        (tipo) => Number(tipo.estadoId) === ESTADO_ACTIVO || Number(tipo.id) === Number(formData.tipoEspacioId)
      ),
    [tiposEspacio, formData.tipoEspacioId]
  );

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setErrors({});
    setServerError("");

    if (!isEdit || !selectedRow?.id) {
      setFormData({ ...initialData, sedeId: toId(initialSedeId), bloqueId: toId(initialBloqueId) });
      return undefined;
    }

    axios
      .get(`/v1/espacio/${selectedRow.id}`, authHeaders)
      .then(({ data }) => {
        if (!active) return;
        const coords = splitCoordinates(data.coordenadas);
        const bloque = bloques.find((item) => Number(item.id) === Number(data.bloqueId));
        setFormData({
          id: toId(data.id ?? selectedRow.id),
          sedeId: toId(bloque?.sedeId ?? selectedRow.sedeId),
          bloqueId: toId(data.bloqueId),
          nombre: data.nombre ?? "",
          tipoEspacioId: toId(data.tipoEspacioId),
          direccion: data.direccion ?? "",
          latitud: coords.latitud,
          longitud: coords.longitud,
          descripcion: data.descripcion ?? "",
          geolocalizacion: data.geolocalizacion ?? null,
          estadoId: toId(data.estadoId) || ESTADO_ACTIVO,
        });
      })
      .catch((error) => {
        if (active) setServerError(resolveErrorText(error, t, "espacio.messages.loadError"));
      });

    return () => {
      active = false;
    };
  }, [authHeaders, initialBloqueId, initialSedeId, isEdit, open, selectedRow]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (name === "bloqueId" || name === "tipoEspacioId") {
      setFormData((prev) => ({ ...prev, [name]: toId(value) }));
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
      setServerError(t("espacio.form.validation.locationUnavailable"));
    } finally {
      setLocating(false);
    }
  };

  const validate = () => {
    const next = {};
    if (!formData.sedeId) next.sedeId = t("espacio.form.validation.sedeRequired");
    if (!formData.bloqueId) next.bloqueId = t("espacio.form.validation.bloqueRequired");

    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("espacio.form.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("espacio.form.validation.nameMax", { max: NOMBRE_MAX });
    else if (INVALID_CHARS.test(nombre)) next.nombre = t("espacio.form.validation.invalidChars");

    if (!formData.tipoEspacioId) next.tipoEspacioId = t("espacio.form.validation.typeRequired");

    const direccion = formData.direccion.trim();
    if (direccion.length > DIRECCION_MAX) {
      next.direccion = t("espacio.form.validation.addressMax", { max: DIRECCION_MAX });
    } else if (INVALID_CHARS.test(direccion)) next.direccion = t("espacio.form.validation.invalidChars");

    Object.assign(
      next,
      validateCoordinates(formData.latitud, formData.longitud, {
        both: t("espacio.form.validation.coordinatesBoth"),
        latitude: t("espacio.form.validation.latitudeRange"),
        longitude: t("espacio.form.validation.longitudeRange"),
      })
    );

    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("espacio.form.validation.descriptionMax", { max: DESCRIPCION_MAX });
    } else if (INVALID_CHARS.test(formData.descripcion)) {
      next.descripcion = t("espacio.form.validation.invalidChars");
    }

    setErrors(next);
    const count = Object.keys(next).length;
    setServerError(count > 0 ? t("espacio.form.validation.requiredBanner", { count }) : "");
    return count === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");

    const payload = {
      bloqueId: Number(formData.bloqueId),
      tipoEspacioId: Number(formData.tipoEspacioId),
      nombre: formData.nombre.trim(),
      direccion: formData.direccion.trim() || null,
      coordenadas: joinCoordinates(formData.latitud, formData.longitud),
      geolocalizacion: formData.geolocalizacion || null,
      descripcion: formData.descripcion.trim() || null,
      estadoId: isEdit ? Number(formData.estadoId) : ESTADO_ACTIVO,
    };

    try {
      if (isEdit && formData.id) {
        await axios.put(`/v1/espacio/${formData.id}`, { id: Number(formData.id), ...payload }, authHeaders);
      } else {
        await axios.post("/v1/espacio", payload, authHeaders);
      }
      setMessage({
        open: true,
        severity: "success",
        text: t(isEdit ? "espacio.messages.updateSuccess" : "espacio.messages.createSuccess"),
      });
      setOpen(false);
      reloadData();
    } catch (error) {
      setErrors(resolveFieldErrors(error));
      setServerError(resolveErrorText(error, t, "espacio.messages.saveError"));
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
  const counterHelper = (error, text, length, max) => (
    <Box component="span" sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
      <span>{error || text}</span>
      <span>{`${length}/${max}`}</span>
    </Box>
  );

  return (
    <FormModal
      open={open}
      onClose={() => setOpen(false)}
      onSubmit={handleSubmit}
      title={t(isEdit ? "espacio.form.editTitle" : "espacio.form.createTitle")}
      saving={saving}
      errorMessage={serverError}
      maxWidth="md"
    >
      <Box>
        <Typography sx={sectionTitleSx}>{t("espacio.form.sections.where")}</Typography>
        <Typography sx={{ ...helperSx, mt: 0.5 }}>{t("espacio.form.helpers.where")}</Typography>
      </Box>
      <Autocomplete
        options={sedeOptions}
        value={selectedSede}
        onChange={(event, option) => {
          setFormData((prev) => ({ ...prev, sedeId: option ? option.id : "", bloqueId: "" }));
          setErrors((prev) => ({ ...prev, sedeId: undefined, bloqueId: undefined }));
        }}
        getOptionLabel={(option) => option.nombre}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        noOptionsText={t("espacio.form.helpers.noSedes")}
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
            label={t("espacio.form.fields.sede")}
            placeholder={t("espacio.form.placeholders.sede")}
            required
            size="small"
            error={Boolean(errors.sedeId)}
            helperText={errors.sedeId || selectedSede?.detalle}
          />
        )}
      />
      <FormControl fullWidth size="small" required error={Boolean(errors.bloqueId)} disabled={!formData.sedeId}>
        <InputLabel id="espacio-bloque-label">{t("espacio.form.fields.bloque")}</InputLabel>
        <Select
          labelId="espacio-bloque-label"
          name="bloqueId"
          value={formData.bloqueId}
          label={t("espacio.form.fields.bloque")}
          onChange={handleChange}
        >
          {bloqueOptions.map((bloque) => (
            <MenuItem key={bloque.id} value={Number(bloque.id)}>
              {bloque.nombre}
            </MenuItem>
          ))}
        </Select>
        <FormHelperText>
          {errors.bloqueId || (!formData.sedeId ? t("espacio.form.helpers.bloque") : selectedSede?.nombre)}
        </FormHelperText>
      </FormControl>

      <Typography sx={sectionTitleSx}>{t("espacio.form.sections.data")}</Typography>
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        <TextField
          name="nombre"
          label={t("espacio.form.fields.name")}
          placeholder={t("espacio.form.placeholders.name")}
          value={formData.nombre}
          onChange={handleChange}
          required
          fullWidth
          size="small"
          error={Boolean(errors.nombre)}
          helperText={counterHelper(errors.nombre, t("espacio.form.helpers.name"), formData.nombre.length, NOMBRE_MAX)}
          FormHelperTextProps={{ component: "div", sx: { mx: 0 } }}
          inputProps={{ maxLength: NOMBRE_MAX }}
        />
        <FormControl fullWidth size="small" required error={Boolean(errors.tipoEspacioId)}>
          <InputLabel id="espacio-tipo-label">{t("espacio.form.fields.type")}</InputLabel>
          <Select
            labelId="espacio-tipo-label"
            name="tipoEspacioId"
            value={formData.tipoEspacioId}
            label={t("espacio.form.fields.type")}
            onChange={handleChange}
          >
            {tipoOptions.map((tipo) => (
              <MenuItem key={tipo.id} value={Number(tipo.id)}>
                {tipo.nombre}
              </MenuItem>
            ))}
          </Select>
          {errors.tipoEspacioId ? <FormHelperText>{errors.tipoEspacioId}</FormHelperText> : null}
        </FormControl>
      </Box>

      <Box>
        <Typography sx={sectionTitleSx}>{t("espacio.form.sections.location")}</Typography>
        <Typography sx={{ ...helperSx, mt: 0.5 }}>{t("espacio.form.helpers.location")}</Typography>
      </Box>
      <TextField
        name="direccion"
        label={t("espacio.form.fields.address")}
        placeholder={t("espacio.form.placeholders.address")}
        value={formData.direccion}
        onChange={handleChange}
        fullWidth
        size="small"
        error={Boolean(errors.direccion)}
        helperText={counterHelper(errors.direccion, "", formData.direccion.length, DIRECCION_MAX)}
        FormHelperTextProps={{ component: "div", sx: { mx: 0 } }}
        inputProps={{ maxLength: DIRECCION_MAX }}
      />
      <Box sx={{ ...rowSx, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr auto" } }}>
        <TextField
          name="latitud"
          label={t("espacio.form.fields.latitude")}
          placeholder={t("espacio.form.placeholders.latitude")}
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
          label={t("espacio.form.fields.longitude")}
          placeholder={t("espacio.form.placeholders.longitude")}
          value={formData.longitud}
          onChange={handleChange}
          fullWidth
          size="small"
          error={Boolean(errors.longitud)}
          helperText={errors.longitud}
          inputProps={{ inputMode: "decimal" }}
        />
        <Button variant="outlined" startIcon={<MyLocationOutlinedIcon />} onClick={handleUseLocation} disabled={locating}>
          {t("espacio.form.actions.useLocation")}
        </Button>
      </Box>
      <Typography sx={{ ...helperSx, mt: -1 }}>{t("espacio.form.helpers.coordinates")}</Typography>

      <TextField
        name="descripcion"
        label={t("espacio.form.fields.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={3}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={counterHelper(
          errors.descripcion,
          t("espacio.form.helpers.optional"),
          formData.descripcion.length,
          DESCRIPCION_MAX
        )}
        FormHelperTextProps={{ component: "div", sx: { mx: 0 } }}
      />
    </FormModal>
  );
}

EspacioForm.propTypes = {
  open: PropTypes.bool,
  setOpen: PropTypes.func,
  formMode: PropTypes.oneOf(["create", "edit"]),
  selectedRow: PropTypes.object,
  initialSedeId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  initialBloqueId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  sedes: PropTypes.array,
  bloques: PropTypes.array,
  tiposEspacio: PropTypes.array,
  reloadData: PropTypes.func,
  setMessage: PropTypes.func,
  authHeaders: PropTypes.object,
};
