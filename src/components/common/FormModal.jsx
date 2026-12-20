/*=============================================================================
Nombre del archivo : FormModal.jsx
Descripción        : Modal reusable para formularios de creación y edición.
===============================================================================
CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Versión |      Autor           | Descripción del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Modal reusable para formularios CRUD.
 * @module FormModal
 */
import React from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";

/**
 * Modal de formulario según Modal/Header y Modal/Footer de Figma.
 *
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {function} props.onClose Cierra el modal (X, Cancelar, Escape o clic fuera).
 * @param {function} props.onSubmit Guarda el formulario.
 * @param {string} props.title Título ya traducido.
 * @param {string} [props.description] Texto bajo el título; por defecto, el aviso de campos obligatorios.
 * @param {boolean} [props.showRequiredNotice=true] Muestra el aviso de campos obligatorios cuando no hay `description`.
 * @param {boolean} [props.saving=false] Deshabilita los botones y muestra "Guardando...".
 * @param {boolean} [props.submitDisabled=false] Deshabilita Guardar.
 * @param {string} [props.submitLabel] Texto de Guardar.
 * @param {string} [props.errorMessage] Error del servidor que se muestra arriba de los campos.
 * @param {"xs"|"sm"|"md"|"lg"} [props.maxWidth="sm"] Ancho máximo del modal.
 * @param {React.ReactNode} props.children Campos del formulario.
 * @returns {JSX.Element}
 */
export default function FormModal({
  open,
  onClose,
  onSubmit,
  title,
  description,
  showRequiredNotice = true,
  saving = false,
  submitDisabled = false,
  submitLabel,
  errorMessage,
  maxWidth = "sm",
  children,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const subtitle = description ?? (showRequiredNotice ? t("common.form.requiredNotice") : null);

  const handleClose = () => {
    if (!saving) onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!saving && !submitDisabled) onSubmit();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{ component: "form", onSubmit: handleSubmit, noValidate: true }}
    >
      <DialogTitle component="div">
        <Stack direction="row" alignItems="flex-start" spacing={2}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography component="h2" sx={{ font: "inherit", color: "inherit" }}>
              {title}
            </Typography>
            {subtitle ? (
              <Typography sx={{ mt: 0.5, fontSize: 13, lineHeight: "18px", color: tk.textSecondary }}>
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          <IconButton
            onClick={handleClose}
            disabled={saving}
            aria-label={t("common.actions.close")}
            sx={{ width: 40, height: 40, mt: -1, mr: -1, color: tk.textSecondary }}
          >
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent>
        {errorMessage ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        ) : null}
        <Stack spacing={2}>{children}</Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={handleClose} disabled={saving}>
          {t("common.actions.cancel")}
        </Button>
        <Button type="submit" variant="contained" disabled={saving || submitDisabled}>
          {saving ? t("common.actions.saving") : submitLabel ?? t("common.actions.save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

FormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  showRequiredNotice: PropTypes.bool,
  saving: PropTypes.bool,
  submitDisabled: PropTypes.bool,
  submitLabel: PropTypes.string,
  errorMessage: PropTypes.string,
  maxWidth: PropTypes.oneOf(["xs", "sm", "md", "lg"]),
  children: PropTypes.node.isRequired,
};
