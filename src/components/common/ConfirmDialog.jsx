/*=============================================================================
Nombre del archivo : ConfirmDialog.jsx
Descripción        : Diálogo reusable para confirmar acciones sobre un registro.
===============================================================================
CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Versión |      Autor           | Descripción del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Diálogo de confirmación reusable.
 * @module ConfirmDialog
 */
import React from "react";
import PropTypes from "prop-types";
import { Box, Button, Dialog, DialogActions, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useTranslation } from "react-i18next";

/**
 * Diálogo de confirmación según el ConfirmDialog de Figma.
 * Inactivar usa el botón destructivo y Activar el primario.
 *
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el diálogo está abierto.
 * @param {function} props.onClose Cierra el diálogo sin confirmar.
 * @param {function} props.onConfirm Ejecuta la acción.
 * @param {string} props.title Pregunta ya traducida, por ejemplo "¿Inactivar «Granja»?".
 * @param {string} [props.description] Consecuencia de la acción.
 * @param {string} props.confirmLabel Texto del botón de confirmar.
 * @param {"danger"|"primary"} [props.tone="danger"] Color del botón y del ícono.
 * @param {React.ReactNode} [props.icon] Ícono propio; por defecto, prohibido o visto según el tono.
 * @param {boolean} [props.loading=false] Deshabilita los botones mientras responde el servidor.
 * @returns {JSX.Element}
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  tone = "danger",
  icon,
  loading = false,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const isDanger = tone === "danger";
  const iconColors = isDanger
    ? { bg: tk.statusWarningBg, fg: tk.statusWarningText }
    : { bg: tk.statusSuccessBg, fg: tk.statusSuccessText };

  const handleClose = () => {
    if (!loading) onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="confirm-dialog-title"
      aria-describedby={description ? "confirm-dialog-description" : undefined}
    >
      <Stack direction="row" spacing={2} sx={{ p: 3 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            bgcolor: iconColors.bg,
            color: iconColors.fg,
            "& svg": { fontSize: 20 },
          }}
        >
          {icon ?? (isDanger ? <BlockOutlinedIcon /> : <CheckCircleOutlineIcon />)}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            id="confirm-dialog-title"
            component="h2"
            sx={{
              fontFamily: theme.typography.h3.fontFamily,
              fontWeight: 600,
              fontSize: 16,
              lineHeight: "24px",
              color: tk.textPrimary,
            }}
          >
            {title}
          </Typography>
          {description ? (
            <Typography
              id="confirm-dialog-description"
              sx={{ mt: 0.5, fontSize: 13, lineHeight: "18px", color: tk.textSecondary }}
            >
              {description}
            </Typography>
          ) : null}
        </Box>
      </Stack>
      <DialogActions>
        <Button variant="outlined" onClick={handleClose} disabled={loading}>
          {t("common.actions.cancel")}
        </Button>
        <Button
          variant="contained"
          color={isDanger ? "error" : "primary"}
          onClick={onConfirm}
          disabled={loading}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  confirmLabel: PropTypes.string.isRequired,
  tone: PropTypes.oneOf(["danger", "primary"]),
  icon: PropTypes.node,
  loading: PropTypes.bool,
};
