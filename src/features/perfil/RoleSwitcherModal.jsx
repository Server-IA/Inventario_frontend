import React, { useMemo, useState, useCallback } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Stack, Typography, Card, CardActionArea, CardMedia, CardContent,
  Grid, useTheme, Box, Paper
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import axios from "axios";

// Imágenes por rol (ejemplo)
import rol_admistrador from "/images/cards/rol_admistrador.webp";
import usai_rol_sistema from "/images/cards/usai_rol_sistema.webp";
import rol_nn from "/images/cards/rol_nn.webp";
import rol_gerente from "/images/cards/rol_gerente.webp";
import img1 from "/images/cards/1.jpg";
import img2 from "/images/cards/2.jpg";
import img3 from "/images/cards/3.jpg";
const roleImages = { 1: rol_admistrador, 2:usai_rol_sistema, 3: rol_nn, 4: rol_gerente, 5: img1, 6: img2, 7: img3 };

// --- helper: decodifica payload del JWT sin librerías ---
const decodeJwt = (jwt) => {
  try {
    const [, payload] = jwt.split(".");
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return {};
  }
};

function getRolesFromStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem("rolesByCompany") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export default function RoleSwitcherModal({ open, onClose, onSwitched }) {
  const theme = useTheme();
  const modalSurfaceSx = {
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: theme.palette.mode === "dark" ? "#1a2a28" : "#dfeae6",
    border: `1px solid ${alpha(theme.palette.divider, 0.18)}`,
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 26px 60px rgba(0,0,0,0.42)"
        : "0 26px 60px rgba(17,66,50,0.18)",
  };
  const cardSurfaceSx = {
    borderRadius: 3,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.background.paper, 0.78)
        : alpha(theme.palette.common.white, 0.88),
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 14px 30px rgba(0,0,0,0.22)"
        : "0 12px 26px rgba(17,66,50,0.10)",
  };

  const roles = useMemo(() => {
    const raw = getRolesFromStorage();
    return raw.map(r => ({
      ...r,
      empresaId: Number(r.empresaId),
      rolId: Number(r.rolId),
    }));
  }, []);

  const empresas = useMemo(() => {
    const map = new Map();
    for (const r of roles) {
      if (!map.has(r.empresaId)) {
        map.set(r.empresaId, { id: r.empresaId, nombre: r.empresaNombre });
      }
    }
    return [...map.values()];
  }, [roles]);

  const [empresaId, setEmpresaId] = useState(null);
  const [rolId, setRolId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const doSwitch = useCallback(
    async ({ empresaId: empId, rolId: rId }) => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Tu sesión expiró. Inicia sesión nuevamente.");
        return;
      }

      const payload = { empresaId: Number(empId), rolId: Number(rId) };

      const { data } = await axios.post(
        import.meta.env.VITE_BACKEND_URI + "/auth/switch-context",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const newToken = data?.token;
      if (!newToken) {
        throw new Error("Respuesta inválida del servidor (sin token).");
      }

      // --- NUEVO: usar exp y tver del JWT y limpiar antes de guardar
      const { exp, tver } = decodeJwt(newToken); // exp en segundos
      const expiration = exp ? exp * 1000 : Date.now() + 3 * 60 * 60 * 1000;

      try {
        localStorage.removeItem("token");
        localStorage.removeItem("token_expiration");
        localStorage.removeItem("tver");
        // mantenemos rolesByCompany; viene del login
        // limpiamos nombres/contexto previos
        localStorage.removeItem("empresaId");
        localStorage.removeItem("rolId");
        localStorage.removeItem("empresaNombre");
        localStorage.removeItem("rolNombre");
      } catch { /* no-op */ }

      localStorage.setItem("token", newToken);
      localStorage.setItem("token_expiration", String(expiration));
      if (typeof tver !== "undefined") localStorage.setItem("tver", String(tver));
      localStorage.setItem("empresaId", String(payload.empresaId));
      localStorage.setItem("rolId", String(payload.rolId));

      const emp = empresas.find(e => e.id === payload.empresaId);
      if (emp) localStorage.setItem("empresaNombre", emp.nombre);

      const rol = roles.find(r => r.empresaId === payload.empresaId && r.rolId === payload.rolId);
      if (rol?.rolNombre) localStorage.setItem("rolNombre", rol.rolNombre);

      if (onSwitched) onSwitched();
      onClose();
    },
    [empresas, roles, onSwitched, onClose]
  );

  const handleConfirm = async () => {
    if (empresaId == null || rolId == null) return;
    try {
      setSubmitting(true);
      await doSwitch({ empresaId, rolId });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Error cambiando empresa/rol";
      console.error("switch-context error:", err?.response || err);
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmpresaClick = (eId) => {
    setEmpresaId(eId);
    const rolesDeEmpresa = roles.filter(r => r.empresaId === eId);
    if (rolesDeEmpresa.length === 1) {
      setRolId(rolesDeEmpresa[0].rolId);
    } else {
      setRolId(null);
    }
  };

  const handleRolClick = (rId) => setRolId(rId);

  const isSingleCompany = empresas.length === 1;

  // Estilos reutilizables
  const roleCardSx = {
    width: 240,
    flex: "0 1 240px",
    borderRadius: 3,
    boxShadow: theme.palette.mode === "dark" ? 1 : 2,
    transition: "box-shadow .15s ease, transform .15s ease, border-color .15s ease",
    "&:hover": {
      boxShadow: theme.palette.mode === "dark" ? 4 : 5,
      transform: "translateY(-2px)",
    },
    bgcolor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.background.paper, 0.86)
        : alpha(theme.palette.common.white, 0.92),
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: modalSurfaceSx }}
    >
      <DialogTitle sx={{ pt: 2.4, pb: 1 }}>
        <Typography variant="h6" fontWeight={800}>
          Cambiar empresa y rol
        </Typography>
        <Typography
          variant="body2"
          sx={{
            mt: 0.45,
            color:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.7)
                : "text.secondary",
          }}
        >
          Selecciona el contexto con el que quieres seguir trabajando.
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: 1, pb: 1 }}>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {empresas.length === 0 ? (
            <Stack
              alignItems="center"
              justifyContent="center"
              sx={{
                p: 4,
                ...cardSurfaceSx,
              }}
            >
              <Typography variant="h6">No hay empresas disponibles</Typography>
              <Typography variant="body2" color="text.secondary">
                No tienes empresas asignadas aún.
              </Typography>
            </Stack>
          ) : isSingleCompany ? (
            // ====== SOLO 1 EMPRESA: empresa + roles en horizontal ======
            empresas.map((e) => {
              const rolesDeEmpresa = roles.filter(r => r.empresaId === e.id);
              return (
                <Paper
                  key={e.id}
                  variant="outlined"
                  sx={{
                    p: 2,
                    ...cardSurfaceSx,
                  }}
                >
                  {/* Cabecera de empresa */}
                  <Box sx={{ mb: 2 }}>
                    <Card
                      sx={{
                        width: 260,
                        borderRadius: 2,
                        boxShadow:
                          Number(empresaId) === e.id
                            ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.92)}, 0 16px 30px ${alpha("#000000", theme.palette.mode === "dark" ? 0.24 : 0.12)}`
                            : theme.palette.mode === "dark"
                              ? "0 10px 22px rgba(0,0,0,0.18)"
                              : "0 10px 20px rgba(17,66,50,0.08)",
                        bgcolor:
                          theme.palette.mode === "dark"
                            ? alpha(theme.palette.background.paper, 0.92)
                            : alpha(theme.palette.common.white, 0.96),
                      }}
                    >
                      <CardActionArea onClick={() => handleEmpresaClick(e.id)}>
                        <CardContent sx={{ py: 1.5 }}>
                          <Typography align="center" color={theme.palette.text.primary}>
                            {e.nombre}
                          </Typography>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  </Box>

                  {/* Roles en fila */}
                  <Stack direction="row" useFlexGap flexWrap="wrap" spacing={2}>
                    {rolesDeEmpresa.map((r) => (
                      <Card
                        key={`${r.empresaId}-${r.rolId}`}
                        sx={{
                          ...roleCardSx,
                          boxShadow:
                            Number(rolId) === r.rolId
                              ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.92)}, 0 16px 30px ${alpha("#000000", theme.palette.mode === "dark" ? 0.24 : 0.12)}`
                              : roleCardSx.boxShadow,
                        }}
                      >
                        <CardActionArea onClick={() => handleRolClick(r.rolId)}>
                          <CardMedia
                            component="img"
                            image={roleImages[r.rolId] || img1}
                            alt={r.rolNombre}
                            sx={{ width: "100%", height: 160, objectFit: "cover" }}
                          />
                          <CardContent sx={{ py: 1.5 }}>
                            <Typography align="center" variant="body2">
                              {r.rolNombre}
                            </Typography>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    ))}
                  </Stack>
                </Paper>
              );
            })
          ) : (
            // ====== VARIAS EMPRESAS: cada empresa en su bloque con espacio ======
            <Grid container direction="column" spacing={3}>
              {empresas.map((e) => {
                const rolesDeEmpresa = roles.filter(r => r.empresaId === e.id);
                return (
                  <Grid item xs={12} key={e.id}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        ...cardSurfaceSx,
                      }}
                    >
                      {/* Cabecera de empresa */}
                      <Box sx={{ mb: 2 }}>
                        <Card
                          sx={{
                            width: 260,
                            borderRadius: 2,
                            boxShadow:
                              Number(empresaId) === e.id
                                ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.92)}, 0 16px 30px ${alpha("#000000", theme.palette.mode === "dark" ? 0.24 : 0.12)}`
                                : theme.palette.mode === "dark"
                                  ? "0 10px 22px rgba(0,0,0,0.18)"
                                  : "0 10px 20px rgba(17,66,50,0.08)",
                            bgcolor:
                              theme.palette.mode === "dark"
                                ? alpha(theme.palette.background.paper, 0.92)
                                : alpha(theme.palette.common.white, 0.96),
                          }}
                        >
                          <CardActionArea onClick={() => handleEmpresaClick(e.id)}>
                            <CardContent sx={{ py: 1.5 }}>
                              <Typography align="center" color={theme.palette.text.primary}>
                                {e.nombre}
                              </Typography>
                            </CardContent>
                          </CardActionArea>
                        </Card>
                      </Box>

                      {/* Roles de esa empresa (debajo) */}
                      <Stack direction="row" useFlexGap flexWrap="wrap" spacing={2}>
                        {rolesDeEmpresa.map((r) => (
                          <Card
                            key={`${r.empresaId}-${r.rolId}`}
                            sx={{
                              ...roleCardSx,
                              boxShadow:
                                Number(rolId) === r.rolId
                                  ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.92)}, 0 16px 30px ${alpha("#000000", theme.palette.mode === "dark" ? 0.24 : 0.12)}`
                                  : roleCardSx.boxShadow,
                            }}
                          >
                            <CardActionArea onClick={() => handleRolClick(r.rolId)}>
                              <CardMedia
                                component="img"
                                image={roleImages[r.rolId] || img1}
                                alt={r.rolNombre}
                                sx={{ width: "100%", height: 160, objectFit: "cover" }}
                              />
                              <CardContent sx={{ py: 1.5 }}>
                                <Typography align="center" variant="body2">
                                  {r.rolNombre}
                                </Typography>
                              </CardContent>
                            </CardActionArea>
                          </Card>
                        ))}
                      </Stack>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2.4, pt: 1.2, justifyContent: "center", gap: 1.2 }}>
        <Button
          onClick={onClose}
          disabled={submitting}
          sx={{ minWidth: 120, borderRadius: 999 }}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={empresaId == null || rolId == null || submitting}
          onClick={handleConfirm}
          sx={{ minWidth: 160, borderRadius: 999 }}
        >
          {submitting ? "Cambiando..." : "Cambiar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
