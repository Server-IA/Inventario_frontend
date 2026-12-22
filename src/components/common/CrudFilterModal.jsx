/*=============================================================================
 Nombre del archivo : CrudFilterModal.jsx
 Descripcion        : Modal generico de filtros para modulos CRUD.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-10-30 | 0.4.0   | Cesar Medina         | Evita cargas de opciones    |
 |            |         |                      | con modal cerrado e ignora  |
 |            |         |                      | respuestas obsoletas.       |
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Reutiliza el modal para los |
 |            |         |                      | filtros server-side de      |
 |            |         |                      | producciones.               |
 | 2026-10-23 | 0.4.0   | Jeisson Sanchez      | Agrega filtros de texto y   |
 |            |         |                      | búsqueda reutilizables.     |
 | 2026-09-21 | 0.4.0   | Cesar Medina         | Permite personalizar el     |
 |            |         |                      | estilo visual del modal.    |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Diseño de Figma por grupos, |
 |            |         |                      | borrador hasta aplicar y    |
 |            |         |                      | campo segmentado.           |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Grupos plegables.           |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Ícono y ayuda opcionales por|
 |            |         |                      | campo; ayuda del grupo bajo |
 |            |         |                      | el título y título simple.  |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Grupo sin título.           |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/

import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import FilterAltOffOutlinedIcon from "@mui/icons-material/FilterAltOffOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import SearchableSelect from "./SearchableSelect.jsx";
import SegmentedControl from "./SegmentedControl.jsx";

/**
 * Valores vacíos de todos los campos, usados por Limpiar en el modo por grupos.
 * @param {Array<Object>} fields Campos del modal.
 * @returns {Object}
 */
const buildEmptyValues = (fields) =>
  fields.reduce((acc, field) => ({ ...acc, [field.name]: field.emptyValue ?? "" }), {});

/**
 * Modal genérico de filtros con limpieza automática de campos dependientes.
 * Soporta selects estándar, texto libre, selects con búsqueda local y campo segmentado.
 *
 * Con `sections` usa el diseño de Figma: grupos con título, descripción bajo el título,
 * y los cambios quedan en un borrador que solo se entrega con `onApply(borrador)`.
 * Sin `sections` conserva el comportamiento anterior.
 *
 * @param {Array} fields -> { name, label, labelKey, type, placeholder,
 * placeholderKey, getOptions, options, dependsOn, disabled, clearChildren,
 * fullRow, section, emptyValue, icon, helper(valores) }
 * @param {Array} [sections] -> { id, labelKey, helperKey, columns, collapsible, helperOnTop, plainLabel }
 * @param {string} [descriptionKey] Clave i18n del texto bajo el título.
 */
export default function CrudFilterModal({
  open,
  onClose,
  title,
  titleKey,
  descriptionKey,
  sections,
  fields = [],
  values,
  onChange,
  onApply,
  onClear,
  dialogMaxWidth = "md",
  contentMaxWidth = 1180,
  titleIcon = null,
  paperSx = {},
  titleSx = {},
  contentSx = {},
  bodySx = {},
  actionsSx = {},
  summaryCardSx = {},
  formCardSx = {},
  primaryButtonSx = {},
  secondaryButtonSx = {},
  closeButtonSx = {},
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [options, setOptions] = useState({});
  const isSections = Array.isArray(sections) && sections.length > 0;
  const [draft, setDraft] = useState(values);
  const [expanded, setExpanded] = useState({});
  const formValues = isSections ? draft : values;
  const resolvedTitle = titleKey ? t(titleKey) : title;

  useEffect(() => {
    if (open && isSections) setDraft(values);
  }, [open]);

  const handleFieldChange = (fieldName, value) => {
    const field = fields.find((fieldItem) => fieldItem.name === fieldName);

    if (isSections) {
      setDraft((current) => {
        const next = { ...current, [fieldName]: value };
        (field?.clearChildren ?? []).forEach((childName) => {
          next[childName] = "";
        });
        return next;
      });
      return;
    }

    onChange?.({ name: fieldName, value });

    if (field?.clearChildren?.length) {
      field.clearChildren.forEach((childName) => {
        onChange?.({ name: childName, value: "" });
      });
    }
  };

  useEffect(() => {
    if (!open) return undefined;

    let active = true;

    const loadOptions = async () => {
      for (const field of fields) {
        if (!field.getOptions) continue;

        try {
          const fieldOptions = await field.getOptions(formValues);
          if (!active) return;

          const safeOptions = Array.isArray(fieldOptions) ? fieldOptions : [];
          setOptions((previous) => ({ ...previous, [field.name]: safeOptions }));

          if (safeOptions.length === 1 && !formValues[field.name] && !field.disabled?.(formValues)) {
            handleFieldChange(field.name, safeOptions[0].value ?? safeOptions[0].id);
          }
        } catch {
          if (!active) return;
          setOptions((previous) => ({ ...previous, [field.name]: [] }));
        }
      }
    };

    loadOptions();

    return () => {
      active = false;
    };
  }, [fields, open, formValues]);

  useEffect(() => {
    if (!open) setOptions({});
  }, [open]);

  const renderField = (field) => {
    const isDisabled = Boolean(field.disabled?.(formValues));
    const gridSx = field.fullRow ? { gridColumn: "1 / -1" } : {};
    const fieldLabel = field.labelKey ? t(field.labelKey) : field.label;
    const placeholder = field.placeholderKey ? t(field.placeholderKey) : field.placeholder || "";
    const fieldOptions = field.options || options[field.name] || [];
    const allLabel = field.allLabelKey ? t(field.allLabelKey) : t("common.labels.all", "Todos");

    if (field.type === "segmented") {
      return (
        <Box key={field.name} sx={gridSx}>
          <SegmentedControl
            value={String(formValues[field.name] ?? "")}
            onChange={(value) => handleFieldChange(field.name, value)}
            ariaLabel={fieldLabel}
            options={fieldOptions.map((option) => ({ value: String(option.value), label: option.label }))}
          />
        </Box>
      );
    }

    if (field.type === "text" || field.type === "date") {
      return (
        <Box key={field.name} sx={gridSx}>
          <TextField
            fullWidth
            size="small"
            id={`${field.name}-filter-input`}
            label={fieldLabel}
            placeholder={placeholder}
            type={field.type === "date" ? "date" : "text"}
            value={formValues[field.name] || ""}
            disabled={isDisabled}
            onChange={(event) => handleFieldChange(field.name, event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      );
    }

    if (field.type === "searchableSelect") {
      return (
        <Box key={field.name} sx={gridSx}>
          <SearchableSelect
            fullWidth
            size="small"
            name={field.name}
            label={fieldLabel}
            placeholder={placeholder || t("common.actions.search", "Buscar...")}
            emptyOptionLabel={allLabel}
            noOptionsText={t("common.labels.noOptions", "Sin resultados")}
            value={formValues[field.name] || ""}
            disabled={isDisabled}
            options={fieldOptions}
            onChange={(event) => handleFieldChange(field.name, event.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      );
    }

    const selectControl = (
    <FormControl fullWidth size="small" disabled={isDisabled}>
        <InputLabel id={`${field.name}-filter-label`} shrink={isSections ? true : undefined}>
          {fieldLabel}
        </InputLabel>
        <Select
          labelId={`${field.name}-filter-label`}
          label={fieldLabel}
          value={formValues[field.name] || ""}
          displayEmpty={isSections}
          notched={isSections ? true : undefined}
          onChange={(event) => handleFieldChange(field.name, event.target.value)}
        >
          <MenuItem value="">{allLabel}</MenuItem>
          {fieldOptions.map((option) => (
            <MenuItem key={option.value ?? option.id} value={option.value ?? option.id}>
              {option.label ?? option.nombre ?? option.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
    const helperText = field.helper?.(formValues);

    if (!field.icon && !helperText) {
      return (
        <Box key={field.name} sx={gridSx}>
          {selectControl}
        </Box>
      );
    }

    return (
      <Stack key={field.name} direction="row" spacing={1.5} alignItems="flex-start" sx={gridSx}>
        {field.icon ? (
          <Box
            aria-hidden
            sx={{
              width: 32,
              height: 32,
              mt: 0.5,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: `${theme.tokens.radius.sm}px`,
              bgcolor: theme.tokens.brandSoft,
              color: theme.tokens.brandPrimary,
              "& svg": { fontSize: 18 },
            }}
          >
            {field.icon}
          </Box>
        ) : null}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {selectControl}
          {helperText ? (
            <Typography sx={{ mt: 0.5, fontSize: 12, lineHeight: "16px", color: theme.tokens.textSecondary }}>
              {helperText}
            </Typography>
          ) : null}
        </Box>
      </Stack>
    );
  };

  if (isSections) {
    const tk = theme.tokens;
    const sectionTitleSx = {
      fontSize: 12,
      fontWeight: 600,
      lineHeight: "16px",
      letterSpacing: "0.04em",
      textTransform: "uppercase",
      color: tk.textMuted,
    };
    const helperSx = { fontSize: 12, lineHeight: "16px", color: tk.textSecondary };

    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle component="div">
          <Stack direction="row" alignItems="flex-start" spacing={2}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography component="h2" sx={{ font: "inherit", color: "inherit" }}>
                {resolvedTitle}
              </Typography>
              {descriptionKey ? (
                <Typography sx={{ mt: 0.5, fontSize: 13, lineHeight: "18px", color: tk.textSecondary }}>
                  {t(descriptionKey)}
                </Typography>
              ) : null}
            </Box>
            <IconButton
              onClick={onClose}
              aria-label={t("common.actions.close")}
              sx={{ width: 40, height: 40, mt: -1, mr: -1, color: tk.textSecondary }}
            >
              <CloseIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2.5}>
            {sections.map((section) => {
              const sectionFields = fields.filter((field) => field.section === section.id);
              if (sectionFields.length === 0) return null;
              if (section.collapsible) {
                const isOpen = Boolean(expanded[section.id]);
                return (
                  <Box
                    key={section.id}
                    sx={{ bgcolor: tk.bgSurfaceSubtle, borderRadius: `${tk.radius.md}px`, overflow: "hidden" }}
                  >
                    <Button
                      fullWidth
                      color="inherit"
                      onClick={() => setExpanded((current) => ({ ...current, [section.id]: !isOpen }))}
                      aria-expanded={isOpen}
                      sx={{ justifyContent: "flex-start", textAlign: "left", px: 2, py: 1.5, gap: 1.5 }}
                    >
                      <MapOutlinedIcon sx={{ fontSize: 20, color: tk.brandPrimary }} />
                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 600, color: tk.textPrimary }}>
                          {t(section.labelKey)}
                        </Typography>
                        {section.helperKey ? <Typography sx={helperSx}>{t(section.helperKey)}</Typography> : null}
                      </Box>
                      <ChevronRightIcon
                        sx={{ color: tk.textSecondary, transform: isOpen ? "rotate(90deg)" : "none", transition: "transform 0.2s" }}
                      />
                    </Button>
                    {isOpen ? (
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: `repeat(${section.columns ?? 1}, 1fr)` },
                          gap: 1.25,
                          px: 2,
                          pb: 2,
                          pt: 0.5,
                        }}
                      >
                        {sectionFields.map(renderField)}
                      </Box>
                    ) : null}
                  </Box>
                );
              }
              const sectionHelper = section.helperKey ? (
                <Typography sx={helperSx}>{t(section.helperKey)}</Typography>
              ) : null;
              return (
                <Stack key={section.id} spacing={1.5}>
                  {section.labelKey ? (
                    <Box>
                      <Typography
                        sx={
                          section.plainLabel
                            ? { fontSize: 13, fontWeight: 500, lineHeight: "18px", color: tk.textPrimary }
                            : sectionTitleSx
                        }
                      >
                        {t(section.labelKey)}
                      </Typography>
                      {section.helperOnTop ? <Box sx={{ mt: 0.25 }}>{sectionHelper}</Box> : null}
                    </Box>
                  ) : null}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: `repeat(${section.columns ?? 1}, 1fr)` },
                      gap: 1.25,
                    }}
                  >
                    {sectionFields.map(renderField)}
                  </Box>
                  {section.helperOnTop ? null : sectionHelper}
                </Stack>
              );
            })}
            <Stack direction="row" spacing={1} alignItems="center">
              <InfoOutlinedIcon sx={{ fontSize: 16, color: tk.statusInfoSolid }} />
              <Typography sx={helperSx}>{t("common.filters.draftNote")}</Typography>
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="text" startIcon={<FilterAltOffOutlinedIcon />} onClick={() => setDraft(buildEmptyValues(fields))}>
            {t("common.actions.clear", "Limpiar")}
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button variant="outlined" onClick={onClose}>
            {t("common.actions.cancel", "Cancelar")}
          </Button>
          <Button variant="contained" onClick={() => onApply(draft)}>
            {t("common.filters.apply")}
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={dialogMaxWidth}
      fullWidth
      PaperProps={{ sx: paperSx }}
    >
      <DialogTitle sx={titleSx}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          sx={{ width: "100%", maxWidth: contentMaxWidth, mx: "auto" }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            {titleIcon}
            <Typography variant="h5" sx={{ fontSize: "1.15rem", fontWeight: 700, color: "inherit" }}>
              {resolvedTitle}
            </Typography>
          </Stack>
          <IconButton
            onClick={onClose}
            size="small"
            aria-label={t("common.actions.close")}
            sx={closeButtonSx}
          >
            <CloseIcon sx={{ color: "inherit" }} />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent sx={contentSx}>
        <Stack spacing={3} sx={{ width: "100%", maxWidth: contentMaxWidth, mx: "auto", mt: 1.5 }}>
          {Object.keys(summaryCardSx).length > 0 ? (
            <Card elevation={0} sx={summaryCardSx}>
              <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: "inherit" }}>
                  {resolvedTitle}
                </Typography>
              </CardContent>
            </Card>
          ) : null}

          <Card sx={formCardSx}>
            <CardContent sx={{ p: { xs: 2.75, sm: 3.25 } }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                  ...bodySx,
                }}
              >
                {fields.map(renderField)}
              </Box>
            </CardContent>
          </Card>
        </Stack>
      </DialogContent>

      <DialogActions sx={actionsSx}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", sm: "center" }}
          sx={{ width: "100%", maxWidth: contentMaxWidth, mx: "auto" }}
        >
          <Button onClick={onClear} sx={secondaryButtonSx}>
            {t("common.actions.clear", "Limpiar")}
          </Button>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ width: { xs: "100%", sm: "auto" } }}>
            <Button onClick={onClose} sx={secondaryButtonSx}>
              {t("common.actions.cancel", "Cancelar")}
            </Button>
            <Button variant="contained" onClick={onApply} sx={primaryButtonSx}>
              {t("common.actions.apply", "Aplicar")}
            </Button>
          </Stack>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

CrudFilterModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string,
  titleKey: PropTypes.string,
  descriptionKey: PropTypes.string,
  sections: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      labelKey: PropTypes.string.isRequired,
      helperKey: PropTypes.string,
      columns: PropTypes.number,
      collapsible: PropTypes.bool,
    })
  ),
  fields: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      label: PropTypes.string,
      labelKey: PropTypes.string,
      type: PropTypes.oneOf(["select", "text", "date", "searchableSelect", "segmented"]),
      placeholder: PropTypes.string,
      placeholderKey: PropTypes.string,
      allLabelKey: PropTypes.string,
      getOptions: PropTypes.func,
      options: PropTypes.array,
      dependsOn: PropTypes.array,
      disabled: PropTypes.func,
      clearChildren: PropTypes.array,
      fullRow: PropTypes.bool,
      section: PropTypes.string,
      emptyValue: PropTypes.string,
    })
  ).isRequired,
  values: PropTypes.object.isRequired,
  onChange: PropTypes.func,
  onApply: PropTypes.func.isRequired,
  onClear: PropTypes.func,
  dialogMaxWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.oneOf([false])]),
  contentMaxWidth: PropTypes.number,
  titleIcon: PropTypes.node,
  paperSx: PropTypes.object,
  titleSx: PropTypes.object,
  contentSx: PropTypes.object,
  bodySx: PropTypes.object,
  actionsSx: PropTypes.object,
  summaryCardSx: PropTypes.object,
  formCardSx: PropTypes.object,
  primaryButtonSx: PropTypes.object,
  secondaryButtonSx: PropTypes.object,
  closeButtonSx: PropTypes.object,
};
