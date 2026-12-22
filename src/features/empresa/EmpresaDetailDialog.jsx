/*=============================================================================
 Nombre del archivo : EmpresaDetailDialog.jsx
 Descripcion        : Detalle de una empresa en un modal (HU-043.3).
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-08-16 | 0.5.0   | Jeisson Sanchez      | HU-043.3 Detalle empresa                      |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Diseño de Figma: datos, descripción, sedes y  |
 |            |         |                      | acciones de editar e inactivar.               |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Modal de detalle de empresa.
 * @module EmpresaDetailDialog
 */
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import StatusBadge from "@/components/common/StatusBadge";
import { resolveErrorText } from "@/components/utils/apiErrors";
import { loadEmpresaLogoUrl } from "./empresaLogo";

const ESTADO_ACTIVO = 1;
const SEDES_PAGE_SIZE = 2000;

/**
 * Muestra el detalle de una empresa con sus datos, descripción y sedes.
 * @param {Object} props Propiedades del componente.
 * @param {boolean} props.open Controla si el modal está abierto.
 * @param {number|null} props.empresaId Empresa a consultar.
 * @param {function} props.onClose Cierra el modal.
 * @param {function} props.onEdit Abre el formulario de edición.
 * @param {function} props.onToggleState Abre la confirmación de inactivar o activar.
 * @returns {JSX.Element}
 */
export default function EmpresaDetailDialog({ open, empresaId, onClose, onEdit, onToggleState }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const [data, setData] = useState(null);
  const [sedes, setSedes] = useState([]);
  const [logoUrl, setLogoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !empresaId) return undefined;
    let active = true;
    setData(null);
    setSedes([]);
    setLogoUrl("");
    setError("");
    setLoading(true);

    Promise.allSettled([
      axios.get(`/v1/empresas/${empresaId}`),
      axios.get("/v1/sede", { params: { page: 0, size: SEDES_PAGE_SIZE } }),
    ]).then(([detalleRes, sedesRes]) => {
      if (!active) return;
      if (detalleRes.status === "fulfilled") {
        const detalle = detalleRes.value.data ?? {};
        setData(detalle);
        if (detalle.logo) {
          loadEmpresaLogoUrl(empresaId).then((url) => {
            if (active) setLogoUrl(url);
            else if (url) URL.revokeObjectURL(url);
          });
        }
      } else {
        setError(resolveErrorText(detalleRes.reason, t, "empresa.detail.loadError"));
      }
      if (sedesRes.status === "fulfilled") {
        const payload = sedesRes.value.data;
        const list = Array.isArray(payload) ? payload : payload?.content ?? [];
        setSedes(list.filter((sede) => Number(sede.empresaId) === Number(empresaId)));
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [empresaId, open]);

  useEffect(
    () => () => {
      if (logoUrl) URL.revokeObjectURL(logoUrl);
    },
    [logoUrl]
  );

  const isActive = Number(data?.estadoId) === ESTADO_ACTIVO;
  const fields = [
    { label: t("empresa.detail.idType"), value: data?.tipoIdentificacionNombre },
    { label: t("empresa.detail.identification"), value: data?.identificacion },
    { label: t("empresa.detail.email"), value: data?.correo },
    { label: t("empresa.detail.phone"), value: data?.celular },
    { label: t("empresa.detail.contact"), value: data?.contacto },
    { label: t("empresa.detail.responsible"), value: data?.personaResponsableNombre },
  ];
  const sectionTitleSx = {
    fontSize: 12,
    fontWeight: 600,
    lineHeight: "16px",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: tk.textSecondary,
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        sx={{ px: 3, py: 2.5, bgcolor: tk.bgSurfaceSubtle, borderBottom: `1px solid ${tk.borderSubtle}` }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
            borderRadius: `${tk.radius.md}px`,
            bgcolor: tk.brandSoft,
            color: tk.brandPrimary,
          }}
        >
          {logoUrl ? (
            <Box
              component="img"
              src={logoUrl}
              alt={t("empresa.detail.logoAlt", { name: data?.nombre ?? "" })}
              sx={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          ) : (
            <BusinessOutlinedIcon />
          )}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h2" sx={{ fontSize: 20, fontWeight: 600, lineHeight: "28px", color: tk.textPrimary }}>
            {data?.nombre ?? ""}
          </Typography>
          {data ? (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 0.5 }}>
              <Typography sx={{ fontSize: 13, color: tk.textSecondary }}>
                {[data.tipoIdentificacionNombre, data.identificacion].filter(Boolean).join(" ")}
              </Typography>
              <StatusBadge
                label={t(isActive ? "common.labels.active" : "common.labels.inactive")}
                tone={isActive ? "success" : "neutral"}
              />
            </Stack>
          ) : null}
        </Box>
        <IconButton onClick={onClose} aria-label={t("common.actions.close")} sx={{ color: tk.textSecondary }}>
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Stack>

      <DialogContent sx={{ pt: 2.5 }}>
        {loading ? (
          <Stack alignItems="center" sx={{ py: 4 }}>
            <CircularProgress size={28} />
          </Stack>
        ) : null}
        {error ? <Alert severity="error">{error}</Alert> : null}
        {data && !loading ? (
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                border: `1px solid ${tk.borderSubtle}`,
                borderRadius: `${tk.radius.md}px`,
                "& > div": { px: 2, py: 1.5, borderBottom: `1px solid ${tk.borderSubtle}` },
                "& > div:nth-last-of-type(-n+2)": { borderBottom: { sm: "none" } },
                "& > div:last-of-type": { borderBottom: "none" },
              }}
            >
              {fields.map((field) => (
                <Box key={field.label}>
                  <Typography sx={{ fontSize: 12, lineHeight: "16px", color: tk.textSecondary }}>{field.label}</Typography>
                  <Typography sx={{ mt: 0.5, fontSize: 14, lineHeight: "20px", color: tk.textPrimary }}>
                    {field.value || "—"}
                  </Typography>
                </Box>
              ))}
            </Box>

            <Box>
              <Typography sx={sectionTitleSx}>{t("empresa.detail.description")}</Typography>
              <Typography sx={{ mt: 1, fontSize: 14, lineHeight: "20px", color: tk.textPrimary }}>
                {data.descripcion || "—"}
              </Typography>
            </Box>

            {sedes.length > 0 ? (
              <Box>
                <Typography sx={sectionTitleSx}>{t("empresa.detail.sedes", { count: sedes.length })}</Typography>
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1} sx={{ mt: 1 }}>
                  {sedes.map((sede) => (
                    <Stack
                      key={sede.id}
                      direction="row"
                      spacing={0.75}
                      alignItems="center"
                      sx={{
                        px: 1.5,
                        py: 0.5,
                        borderRadius: `${tk.radius.full}px`,
                        bgcolor: tk.bgSurfaceSubtle,
                        color: tk.textPrimary,
                        fontSize: 13,
                      }}
                    >
                      <PlaceOutlinedIcon sx={{ fontSize: 16, color: tk.brandPrimary }} />
                      <span>{sede.nombre}</span>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            ) : null}
          </Stack>
        ) : null}
      </DialogContent>

      <DialogActions>
        <Button variant="text" onClick={onClose} sx={{ mr: "auto" }}>
          {t("common.actions.close")}
        </Button>
        <Button
          variant="outlined"
          onClick={onToggleState}
          disabled={!data}
          startIcon={isActive ? <BlockOutlinedIcon /> : <CheckCircleOutlineIcon />}
        >
          {t(isActive ? "common.actions.inactivate" : "common.actions.activate")}
        </Button>
        <Button variant="contained" onClick={onEdit} disabled={!data} startIcon={<EditOutlinedIcon />}>
          {t("common.actions.edit")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

EmpresaDetailDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  empresaId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onClose: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onToggleState: PropTypes.func.isRequired,
};
