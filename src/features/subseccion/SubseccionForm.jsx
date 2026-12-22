/*=============================================================================
 Nombre del archivo : SubseccionForm.jsx
 Descripcion        : Formulario modal del modulo de subsecciones.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de          |
 |            |         |                      | subseccion.                                   |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Usa FormModal; sede, bloque, espacio y        |
 |            |         |                      | sección en cascada; sin campo de estado.      |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Formulario de creación y edición de subsecciones.
 * @module SubseccionForm
 */
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Autocomplete,
  Box,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import DoorFrontOutlinedIcon from "@mui/icons-material/DoorFrontOutlined";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import FormModal from "@/components/common/FormModal";
import { resolveErrorText, resolveFieldErrors } from "@/components/utils/apiErrors";

const ESTADO_ACTIVO = 1;
const NOMBRE_MAX = 100;
const DESCRIPCION_MAX = 2048;
const INVALID_CHARS = /[<>"'`;{}[\]\\]/;

const toId = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : "";
};

const initialData = {
  id: null,
  sedeId: "",
  bloqueId: "",
  espacioId: "",
  seccionId: "",
  nombre: "",
  descripcion: "",
  estadoId: ESTADO_ACTIVO,
  empresaId: null,
};

/**
 * Fila de un nivel de la ubicación con su ícono a la izquierda.
 * @param {Object} props Propiedades del componente.
 * @param {React.ReactNode} props.icon Ícono del nivel.
 * @param {React.ReactNode} props.children Campo del nivel.
 * @returns {JSX.Element}
 */
function LevelRow({ icon, children }) {
  const theme = useTheme();
  const tk = theme.tokens;
  return (
    <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
      <Box
        aria-hidden
        sx={{
          width: 32,
          height: 32,
          mt: 0.5,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: `${tk.radius.sm}px`,
          bgcolor: tk.brandSoft,
          color: tk.brandPrimary,
          "& svg": { fontSize: 18 },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
    </Box>
  );
}

LevelRow.propTypes = {
  icon: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
};

/**
 * Modal para agregar o editar una subsección, con la cascada sede, bloque, espacio y sección.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {function} props.setOpen Abre o cierra el modal.
 * @param {"create"|"edit"} props.formMode Modo del formulario.
 * @param {Object|null} props.selectedRow Subsección de la lista a editar.
 * @param {Object} [props.initialFilters] Filtros aplicados en la lista, para prellenar al crear.
 * @param {Array<Object>} props.sedes Sedes de la empresa.
 * @param {Array<Object>} props.bloques Bloques de la empresa, con `tipoNombre`.
 * @param {Array<Object>} props.espacios Espacios de la empresa, con `tipoNombre`.
 * @param {Array<Object>} props.secciones Secciones de la empresa.
 * @param {function} props.reloadData Recarga la lista después de guardar.
 * @param {function} props.setMessage Muestra el aviso de resultado.
 * @param {Object} props.authHeaders Cabeceras de autenticación.
 * @returns {JSX.Element}
 */
export default function SubseccionForm({
  open = false,
  setOpen = () => {},
  formMode = "create",
  selectedRow = null,
  initialFilters = {},
  sedes = [],
  bloques = [],
  espacios = [],
  secciones = [],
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

  const sedeOptions = useMemo(
    () =>
      sedes
        .filter((sede) => Number(sede.estadoId) === ESTADO_ACTIVO || Number(sede.id) === Number(formData.sedeId))
        .map((sede) => ({
          id: Number(sede.id),
          nombre: sede.nombre ?? "",
          detalle: [sede.municipioNombre, sede.departamentoNombre].filter(Boolean).join(", "),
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

  const espacioOptions = useMemo(
    () =>
      espacios.filter(
        (espacio) =>
          Number(espacio.bloqueId) === Number(formData.bloqueId) &&
          (Number(espacio.estadoId) === ESTADO_ACTIVO || Number(espacio.id) === Number(formData.espacioId))
      ),
    [espacios, formData.bloqueId, formData.espacioId]
  );

  const seccionOptions = useMemo(
    () =>
      secciones.filter(
        (seccion) =>
          Number(seccion.espacioId) === Number(formData.espacioId) &&
          (Number(seccion.estadoId) === ESTADO_ACTIVO || Number(seccion.id) === Number(formData.seccionId))
      ),
    [secciones, formData.espacioId, formData.seccionId]
  );

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setErrors({});
    setServerError("");

    if (!isEdit || !selectedRow?.id) {
      setFormData({
        ...initialData,
        sedeId: toId(initialFilters.sedeId),
        bloqueId: toId(initialFilters.bloqueId),
        espacioId: toId(initialFilters.espacioId),
        seccionId: toId(initialFilters.seccionId),
      });
      return undefined;
    }

    axios
      .get(`/v1/subseccion/${selectedRow.id}`, authHeaders)
      .then(({ data }) => {
        if (!active) return;
        const seccion = secciones.find((item) => Number(item.id) === Number(data.seccionId));
        const espacio = seccion ? espacios.find((item) => Number(item.id) === Number(seccion.espacioId)) : null;
        const bloque = espacio ? bloques.find((item) => Number(item.id) === Number(espacio.bloqueId)) : null;
        setFormData({
          id: toId(data.id ?? selectedRow.id),
          sedeId: toId(bloque?.sedeId ?? selectedRow.sedeId),
          bloqueId: toId(espacio?.bloqueId ?? selectedRow.bloqueId),
          espacioId: toId(seccion?.espacioId ?? selectedRow.espacioId),
          seccionId: toId(data.seccionId),
          nombre: data.nombre ?? "",
          descripcion: data.descripcion ?? "",
          estadoId: toId(data.estadoId) || ESTADO_ACTIVO,
          empresaId: data.empresaId ?? null,
        });
      })
      .catch((error) => {
        if (active) setServerError(resolveErrorText(error, t, "subseccion.messages.loadError"));
      });

    return () => {
      active = false;
    };
  }, [authHeaders, initialFilters, isEdit, open, selectedRow]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (name === "bloqueId") {
      setFormData((prev) => ({ ...prev, bloqueId: toId(value), espacioId: "", seccionId: "" }));
      return;
    }
    if (name === "espacioId") {
      setFormData((prev) => ({ ...prev, espacioId: toId(value), seccionId: "" }));
      return;
    }
    if (name === "seccionId") {
      setFormData((prev) => ({ ...prev, seccionId: toId(value) }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const next = {};
    if (!formData.sedeId) next.sedeId = t("subseccion.form.validation.sedeRequired");
    if (!formData.bloqueId) next.bloqueId = t("subseccion.form.validation.bloqueRequired");
    if (!formData.espacioId) next.espacioId = t("subseccion.form.validation.espacioRequired");
    if (!formData.seccionId) next.seccionId = t("subseccion.form.validation.seccionRequired");

    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("subseccion.form.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("subseccion.form.validation.nameMax", { max: NOMBRE_MAX });
    else if (INVALID_CHARS.test(nombre)) next.nombre = t("subseccion.form.validation.invalidChars");

    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("subseccion.form.validation.descriptionMax", { max: DESCRIPCION_MAX });
    } else if (INVALID_CHARS.test(formData.descripcion)) {
      next.descripcion = t("subseccion.form.validation.invalidChars");
    }

    setErrors(next);
    const count = Object.keys(next).length;
    setServerError(count > 0 ? t("subseccion.form.validation.requiredBanner", { count }) : "");
    return count === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");

    const payload = {
      seccionId: Number(formData.seccionId),
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion.trim() || null,
      estadoId: isEdit ? Number(formData.estadoId) : ESTADO_ACTIVO,
      ...(formData.empresaId ? { empresaId: formData.empresaId } : {}),
    };

    try {
      if (isEdit && formData.id) {
        await axios.put(`/v1/subseccion/${formData.id}`, { id: Number(formData.id), ...payload }, authHeaders);
      } else {
        await axios.post("/v1/subseccion", payload, authHeaders);
      }
      setMessage({
        open: true,
        severity: "success",
        text: t(isEdit ? "subseccion.messages.updateSuccess" : "subseccion.messages.createSuccess"),
      });
      setOpen(false);
      reloadData();
    } catch (error) {
      setErrors(resolveFieldErrors(error));
      setServerError(resolveErrorText(error, t, "subseccion.messages.saveError"));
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
  const selectedSede = sedeOptions.find((option) => option.id === Number(formData.sedeId)) ?? null;
  const selectedBloque = bloqueOptions.find((bloque) => Number(bloque.id) === Number(formData.bloqueId));
  const selectedBloqueDetalle = [selectedBloque?.tipoNombre, selectedSede?.nombre].filter(Boolean).join(" · ");
  const selectedEspacio = espacioOptions.find((espacio) => Number(espacio.id) === Number(formData.espacioId));
  const selectedEspacioDetalle = [selectedEspacio?.tipoNombre, selectedBloque?.nombre].filter(Boolean).join(" · ");
  const selectedSeccion = seccionOptions.find((seccion) => Number(seccion.id) === Number(formData.seccionId));
  const selectedSeccionDetalle = selectedSeccion
    ? [t("subseccion.form.fields.section"), selectedEspacio?.nombre].filter(Boolean).join(" · ")
    : "";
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
      title={t(isEdit ? "subseccion.form.editTitle" : "subseccion.form.createTitle")}
      saving={saving}
      errorMessage={serverError}
      maxWidth="md"
    >
      <Box>
        <Typography sx={sectionTitleSx}>{t("subseccion.form.sections.where")}</Typography>
        <Typography sx={{ ...helperSx, mt: 0.5 }}>{t("subseccion.form.helpers.where")}</Typography>
      </Box>
      <LevelRow icon={<PlaceOutlinedIcon />}>
        <Autocomplete
          options={sedeOptions}
          value={selectedSede}
          onChange={(event, option) => {
            setFormData((prev) => ({ ...prev, sedeId: option ? option.id : "", bloqueId: "", espacioId: "", seccionId: "" }));
            setErrors((prev) => ({ ...prev, sedeId: undefined, bloqueId: undefined, espacioId: undefined, seccionId: undefined }));
          }}
          getOptionLabel={(option) => option.nombre}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          noOptionsText={t("subseccion.form.helpers.noSedes")}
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
              label={t("subseccion.form.fields.sede")}
              placeholder={t("subseccion.form.placeholders.sede")}
              required
              size="small"
              error={Boolean(errors.sedeId)}
              helperText={errors.sedeId || selectedSede?.detalle}
            />
          )}
        />
      </LevelRow>
      <LevelRow icon={<ApartmentOutlinedIcon />}>
        <FormControl fullWidth size="small" required error={Boolean(errors.bloqueId)} disabled={!formData.sedeId}>
          <InputLabel id="subseccion-bloque-label">{t("subseccion.form.fields.bloque")}</InputLabel>
          <Select
            labelId="subseccion-bloque-label"
            name="bloqueId"
            value={formData.bloqueId}
            label={t("subseccion.form.fields.bloque")}
            onChange={handleChange}
          >
            {bloqueOptions.map((bloque) => (
              <MenuItem key={bloque.id} value={Number(bloque.id)}>
                {bloque.nombre}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {errors.bloqueId || (!formData.sedeId ? t("subseccion.form.helpers.bloque") : selectedBloqueDetalle)}
          </FormHelperText>
        </FormControl>
      </LevelRow>
      <LevelRow icon={<DoorFrontOutlinedIcon />}>
        <FormControl fullWidth size="small" required error={Boolean(errors.espacioId)} disabled={!formData.bloqueId}>
          <InputLabel id="subseccion-espacio-label">{t("subseccion.form.fields.space")}</InputLabel>
          <Select
            labelId="subseccion-espacio-label"
            name="espacioId"
            value={formData.espacioId}
            label={t("subseccion.form.fields.space")}
            onChange={handleChange}
          >
            {espacioOptions.map((espacio) => (
              <MenuItem key={espacio.id} value={Number(espacio.id)}>
                {espacio.nombre}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {errors.espacioId || (!formData.bloqueId ? t("subseccion.form.helpers.space") : selectedEspacioDetalle)}
          </FormHelperText>
        </FormControl>
      </LevelRow>
      <LevelRow icon={<GridViewOutlinedIcon />}>
        <FormControl fullWidth size="small" required error={Boolean(errors.seccionId)} disabled={!formData.espacioId}>
          <InputLabel id="subseccion-seccion-label" shrink>{t("subseccion.form.fields.section")}</InputLabel>
          <Select
            labelId="subseccion-seccion-label"
            name="seccionId"
            value={formData.seccionId}
            label={t("subseccion.form.fields.section")}
            notched
            onChange={handleChange}
            displayEmpty
            renderValue={(value) =>
              value ? (
                seccionOptions.find((seccion) => Number(seccion.id) === Number(value))?.nombre ?? ""
              ) : (
                <Box component="span" sx={{ color: tk.textMuted }}>
                  {t("subseccion.form.placeholders.seccion")}
                </Box>
              )
            }
          >
            {seccionOptions.map((seccion) => (
              <MenuItem key={seccion.id} value={Number(seccion.id)}>
                {seccion.nombre}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {errors.seccionId || (!formData.espacioId ? t("subseccion.form.helpers.section") : selectedSeccionDetalle)}
          </FormHelperText>
        </FormControl>
      </LevelRow>
      <Typography sx={sectionTitleSx}>{t("subseccion.form.sections.data")}</Typography>
      <TextField
        name="nombre"
        label={t("subseccion.form.fields.name")}
        placeholder={t("subseccion.form.placeholders.name")}
        value={formData.nombre}
        onChange={handleChange}
        required
        fullWidth
        size="small"
        error={Boolean(errors.nombre)}
        helperText={counterHelper(errors.nombre, "", formData.nombre.length, NOMBRE_MAX)}
        FormHelperTextProps={{ component: "div", sx: { mx: 0 } }}
        inputProps={{ maxLength: NOMBRE_MAX }}
      />

      <TextField
        name="descripcion"
        label={t("subseccion.form.fields.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={3}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={counterHelper(
          errors.descripcion,
          t("subseccion.form.helpers.optional"),
          formData.descripcion.length,
          DESCRIPCION_MAX
        )}
        FormHelperTextProps={{ component: "div", sx: { mx: 0 } }}
      />
    </FormModal>
  );
}

SubseccionForm.propTypes = {
  open: PropTypes.bool,
  setOpen: PropTypes.func,
  formMode: PropTypes.oneOf(["create", "edit"]),
  selectedRow: PropTypes.object,
  initialFilters: PropTypes.object,
  sedes: PropTypes.array,
  bloques: PropTypes.array,
  espacios: PropTypes.array,
  secciones: PropTypes.array,
  reloadData: PropTypes.func,
  setMessage: PropTypes.func,
  authHeaders: PropTypes.object,
};
