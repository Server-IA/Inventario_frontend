/*=============================================================================
 Nombre del archivo : SeccionForm.jsx
 Descripcion        : Formulario modal del modulo de secciones.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Se migra y renombra el formulario de seccion. |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Usa FormModal; sede, bloque y espacio en      |
 |            |         |                      | cascada; sin campo de estado.                 |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Formulario de creación y edición de secciones.
 * @module SeccionForm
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
 * Modal para agregar o editar una sección, con la cascada sede, bloque y espacio.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {function} props.setOpen Abre o cierra el modal.
 * @param {"create"|"edit"} props.formMode Modo del formulario.
 * @param {Object|null} props.selectedRow Sección de la lista a editar.
 * @param {Object} [props.initialFilters] Filtros aplicados en la lista, para prellenar al crear.
 * @param {Array<Object>} props.sedes Sedes de la empresa.
 * @param {Array<Object>} props.bloques Bloques de la empresa, con `tipoNombre`.
 * @param {Array<Object>} props.espacios Espacios de la empresa, con `tipoNombre`.
 * @param {function} props.reloadData Recarga la lista después de guardar.
 * @param {function} props.setMessage Muestra el aviso de resultado.
 * @param {Object} props.authHeaders Cabeceras de autenticación.
 * @returns {JSX.Element}
 */
export default function SeccionForm({
  open = false,
  setOpen = () => {},
  formMode = "create",
  selectedRow = null,
  initialFilters = {},
  sedes = [],
  bloques = [],
  espacios = [],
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
      });
      return undefined;
    }

    axios
      .get(`/v1/seccion/${selectedRow.id}`, authHeaders)
      .then(({ data }) => {
        if (!active) return;
        const espacio = espacios.find((item) => Number(item.id) === Number(data.espacioId));
        const bloque = espacio ? bloques.find((item) => Number(item.id) === Number(espacio.bloqueId)) : null;
        setFormData({
          id: toId(data.id ?? selectedRow.id),
          sedeId: toId(bloque?.sedeId ?? selectedRow.sedeId),
          bloqueId: toId(espacio?.bloqueId ?? selectedRow.bloqueId),
          espacioId: toId(data.espacioId),
          nombre: data.nombre ?? "",
          descripcion: data.descripcion ?? "",
          estadoId: toId(data.estadoId) || ESTADO_ACTIVO,
          empresaId: data.empresaId ?? null,
        });
      })
      .catch((error) => {
        if (active) setServerError(resolveErrorText(error, t, "seccion.messages.loadError"));
      });

    return () => {
      active = false;
    };
  }, [authHeaders, initialFilters, isEdit, open, selectedRow]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (name === "bloqueId") {
      setFormData((prev) => ({ ...prev, bloqueId: toId(value), espacioId: "" }));
      return;
    }
    if (name === "espacioId") {
      setFormData((prev) => ({ ...prev, espacioId: toId(value) }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const next = {};
    if (!formData.sedeId) next.sedeId = t("seccion.form.validation.sedeRequired");
    if (!formData.bloqueId) next.bloqueId = t("seccion.form.validation.bloqueRequired");
    if (!formData.espacioId) next.espacioId = t("seccion.form.validation.espacioRequired");

    const nombre = formData.nombre.trim();
    if (!nombre) next.nombre = t("seccion.form.validation.nameRequired");
    else if (nombre.length > NOMBRE_MAX) next.nombre = t("seccion.form.validation.nameMax", { max: NOMBRE_MAX });
    else if (INVALID_CHARS.test(nombre)) next.nombre = t("seccion.form.validation.invalidChars");

    if (formData.descripcion.trim().length > DESCRIPCION_MAX) {
      next.descripcion = t("seccion.form.validation.descriptionMax", { max: DESCRIPCION_MAX });
    } else if (INVALID_CHARS.test(formData.descripcion)) {
      next.descripcion = t("seccion.form.validation.invalidChars");
    }

    setErrors(next);
    const count = Object.keys(next).length;
    setServerError(count > 0 ? t("seccion.form.validation.requiredBanner", { count }) : "");
    return count === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError("");

    const payload = {
      espacioId: Number(formData.espacioId),
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion.trim() || null,
      estadoId: isEdit ? Number(formData.estadoId) : ESTADO_ACTIVO,
      ...(formData.empresaId ? { empresaId: formData.empresaId } : {}),
    };

    try {
      if (isEdit && formData.id) {
        await axios.put(`/v1/seccion/${formData.id}`, { id: Number(formData.id), ...payload }, authHeaders);
      } else {
        await axios.post("/v1/seccion", payload, authHeaders);
      }
      setMessage({
        open: true,
        severity: "success",
        text: t(isEdit ? "seccion.messages.updateSuccess" : "seccion.messages.createSuccess"),
      });
      setOpen(false);
      reloadData();
    } catch (error) {
      setErrors(resolveFieldErrors(error));
      setServerError(resolveErrorText(error, t, "seccion.messages.saveError"));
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
      title={t(isEdit ? "seccion.form.editTitle" : "seccion.form.createTitle")}
      saving={saving}
      errorMessage={serverError}
      maxWidth="md"
    >
      <Box>
        <Typography sx={sectionTitleSx}>{t("seccion.form.sections.where")}</Typography>
        <Typography sx={{ ...helperSx, mt: 0.5 }}>{t("seccion.form.helpers.where")}</Typography>
      </Box>
      <LevelRow icon={<PlaceOutlinedIcon />}>
        <Autocomplete
          options={sedeOptions}
          value={selectedSede}
          onChange={(event, option) => {
            setFormData((prev) => ({ ...prev, sedeId: option ? option.id : "", bloqueId: "", espacioId: "" }));
            setErrors((prev) => ({ ...prev, sedeId: undefined, bloqueId: undefined, espacioId: undefined }));
          }}
          getOptionLabel={(option) => option.nombre}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          noOptionsText={t("seccion.form.helpers.noSedes")}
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
              label={t("seccion.form.fields.sede")}
              placeholder={t("seccion.form.placeholders.sede")}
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
          <InputLabel id="seccion-bloque-label">{t("seccion.form.fields.bloque")}</InputLabel>
          <Select
            labelId="seccion-bloque-label"
            name="bloqueId"
            value={formData.bloqueId}
            label={t("seccion.form.fields.bloque")}
            onChange={handleChange}
          >
            {bloqueOptions.map((bloque) => (
              <MenuItem key={bloque.id} value={Number(bloque.id)}>
                {bloque.nombre}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {errors.bloqueId || (!formData.sedeId ? t("seccion.form.helpers.bloque") : selectedBloqueDetalle)}
          </FormHelperText>
        </FormControl>
      </LevelRow>
      <LevelRow icon={<DoorFrontOutlinedIcon />}>
        <FormControl fullWidth size="small" required error={Boolean(errors.espacioId)} disabled={!formData.bloqueId}>
          <InputLabel id="seccion-espacio-label" shrink>{t("seccion.form.fields.space")}</InputLabel>
          <Select
            labelId="seccion-espacio-label"
            name="espacioId"
            value={formData.espacioId}
            label={t("seccion.form.fields.space")}
            notched
            onChange={handleChange}
            displayEmpty
            renderValue={(value) =>
              value ? (
                espacioOptions.find((espacio) => Number(espacio.id) === Number(value))?.nombre ?? ""
              ) : (
                <Box component="span" sx={{ color: tk.textMuted }}>
                  {t("seccion.form.placeholders.espacio")}
                </Box>
              )
            }
          >
            {espacioOptions.map((espacio) => (
              <MenuItem key={espacio.id} value={Number(espacio.id)}>
                {espacio.nombre}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {errors.espacioId || (!formData.bloqueId ? t("seccion.form.helpers.space") : selectedEspacioDetalle)}
          </FormHelperText>
        </FormControl>
      </LevelRow>
      <Typography sx={sectionTitleSx}>{t("seccion.form.sections.data")}</Typography>
      <TextField
        name="nombre"
        label={t("seccion.form.fields.name")}
        placeholder={t("seccion.form.placeholders.name")}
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
        label={t("seccion.form.fields.description")}
        value={formData.descripcion}
        onChange={handleChange}
        fullWidth
        multiline
        minRows={3}
        error={Boolean(errors.descripcion)}
        inputProps={{ maxLength: DESCRIPCION_MAX }}
        helperText={counterHelper(
          errors.descripcion,
          t("seccion.form.helpers.optional"),
          formData.descripcion.length,
          DESCRIPCION_MAX
        )}
        FormHelperTextProps={{ component: "div", sx: { mx: 0 } }}
      />
    </FormModal>
  );
}

SeccionForm.propTypes = {
  open: PropTypes.bool,
  setOpen: PropTypes.func,
  formMode: PropTypes.oneOf(["create", "edit"]),
  selectedRow: PropTypes.object,
  initialFilters: PropTypes.object,
  sedes: PropTypes.array,
  bloques: PropTypes.array,
  espacios: PropTypes.array,
  reloadData: PropTypes.func,
  setMessage: PropTypes.func,
  authHeaders: PropTypes.object,
};
