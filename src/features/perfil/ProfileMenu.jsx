/*=============================================================================
 Nombre del archivo : ProfileMenu.jsx
 Descripcion        : Menú desplegable del perfil con acciones del usuario autenticado.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-05-08 | 0.4.0   | Cesar Medina         | Creación del archivo.       |
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra perfil                |
 |            |         |                      | a src/features/perfil.      |
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Redirige el cierre de       |
 |            |         |                      | sesión mediante rutas.      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Elimina props de navegación |
 |            |         |                      | legadas del router manual.  |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-11 | 0.5.0   | Cesar Medina         | Reduce el menú de usuario   |
 |            |         |                      | a su variante circular.     |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * @module ProfileMenu
 * @description Muestra las opciones del usuario autenticado como cambio de
 * contraseña, cambio de logo y cierre de sesión.
 */
import React, { useState, useEffect } from "react";
import { Box, Menu, MenuItem, Divider, Typography, IconButton } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import ChangePasswordDialog from "@/features/seguridad/ChangePasswordDialog.jsx";
import MessageSnackBar from "@/components/MessageSnackBar.jsx";
import ChangeLogoDialog from "./ChangeLogoDialog.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { clearSessionStorage } from "@/lib/auth.js";

/**
 * Extra: si algún día quieres forzar que sólo salga "Cerrar Sesión"
 * desde arriba, puedes pasar la prop optional onlyLogout={true}.
 */
const ProfileMenu = ({
  setIsAuthenticated,
  onlyLogout = false,
  compact = false,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [logoDialogOpen, setLogoDialogOpen] = useState(false);

  const [message, setMessage] = useState({
    open: false,
    severity: "",
    text: "",
  });

  // 🔹 Ahora este label muestra el nombre de la persona (no la empresa)
  const [nombreUsuario, setNombreUsuario] = useState(t("common.profile.defaultName"));

  const location = useLocation();

  // datos locales
  const rolId = localStorage.getItem("rolId"); // <- viene como string normalmente
  // solo rol 1 y 2 pueden ver "Cambiar logo"
  const puedeCambiarLogo = rolId === "1" || rolId === "2";

  useEffect(() => {
    const refreshProfileState = () => {
      const nombrePersona = localStorage.getItem("nombrePersona");

      if (String(nombrePersona || "").trim()) {
        setNombreUsuario(nombrePersona);
      } else {
        setNombreUsuario(t("common.profile.defaultName"));
      }
    };

    refreshProfileState();

    const handleStorage = () => refreshProfileState();
    const handleAuthUpdated = () => refreshProfileState();
    const handleFocus = () => refreshProfileState();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("auth:updated", handleAuthUpdated);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("auth:updated", handleAuthUpdated);
      window.removeEventListener("focus", handleFocus);
    };
  }, [t]);

  const userInitials = String(nombreUsuario || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("") || "MP";

  const handleClick = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    clearSessionStorage();
    localStorage.removeItem("onboardingPersonaId");

    setIsAuthenticated(false);
    navigate("/login", { replace: true });
    handleClose();
  };

  // Detectar rutas "especiales" donde sólo debe salir Cerrar Sesión
  const path = location.pathname || "";
  const showOnlyLogoutByRoute =
    path.includes("/onboarding/persona") ||
    path.includes("/onboarding/empresa") ||
    path.includes("/registro/persona") ||
    path.includes("/registro/empresa") ||
    path.includes("/seguridad/form-registro-persona") ||
    path.includes("/seguridad/form-registro-empresa");

  const showOnlyLogout = Boolean(onlyLogout || showOnlyLogoutByRoute);
  const menuSurfaceSx = {
    mt: 1.1,
    borderRadius: 3.5,
    overflow: "hidden",
    border: `1px solid ${alpha(theme.palette.divider, 0.16)}`,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha("#1a2a28", 0.96)
        : alpha("#dfeae6", 0.98),
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 18px 40px rgba(0,0,0,0.34)"
        : "0 18px 40px rgba(17,66,50,0.16)",
    backdropFilter: "blur(10px)",
  };
  const itemSurfaceSx = {
    mx: 1,
    my: 0.4,
    borderRadius: 2.5,
    backgroundColor:
      theme.palette.mode === "dark"
        ? alpha(theme.palette.background.paper, 0.72)
        : alpha(theme.palette.common.white, 0.82),
    boxShadow:
      theme.palette.mode === "dark"
        ? "0 10px 24px rgba(0,0,0,0.18)"
        : "0 10px 22px rgba(17,66,50,0.08)",
  };

  return (
    <>
      <IconButton
        aria-controls="user-profile-menu"
        aria-haspopup="true"
        onClick={handleClick}
        aria-label={nombreUsuario}
        sx={{
          width: compact ? 38 : 42,
          height: compact ? 38 : 42,
          borderRadius: "50%",
          border: `1px solid ${alpha(theme.palette.common.white, 0.16)}`,
          backgroundColor: alpha(theme.palette.common.white, 0.075),
          color: theme.palette.common.white,
          boxShadow: `0 10px 22px ${alpha("#000000", theme.palette.mode === "dark" ? 0.2 : 0.12)}`,
          "&:hover": {
            backgroundColor: alpha(theme.palette.common.white, 0.13),
            borderColor: alpha(theme.palette.common.white, 0.22),
            boxShadow: `0 12px 26px ${alpha("#000000", theme.palette.mode === "dark" ? 0.24 : 0.16)}`,
          },
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            fontSize: compact ? "0.72rem" : "0.78rem",
            fontWeight: 800,
            color: theme.palette.primary.dark,
            backgroundColor: alpha(theme.palette.common.white, 0.92),
          }}
        >
          {userInitials}
        </Box>
      </IconButton>

      <Menu
        id="user-profile-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleClose}
        MenuListProps={{ sx: { width: 240, py: 0.9 } }}
        PaperProps={{ sx: menuSurfaceSx }}
      >
        <Box
          sx={{
            ...itemSurfaceSx,
            p: 1.5,
            minWidth: 220,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color:
                theme.palette.mode === "dark"
                  ? alpha(theme.palette.common.white, 0.64)
                  : "text.secondary",
            }}
          >
            {t("common.profile.userLabel")}
          </Typography>
          <Typography variant="body2" fontWeight={700} sx={{ mt: 0.35 }}>
            {nombreUsuario}
          </Typography>
        </Box>
        {showOnlyLogout ? (
          <MenuItem onClick={handleLogout} sx={{ ...itemSurfaceSx, py: 1.2, px: 1.3 }}>
            {t("common.profile.logout")}
          </MenuItem>
        ) : (
          <>
            {/* Cambiar contraseña */}
            <MenuItem
              onClick={() => {
                setPasswordDialogOpen(true);
                handleClose();
              }}
              sx={{ ...itemSurfaceSx, py: 1.2, px: 1.3 }}
            >
              {t("common.profile.changePassword")}
            </MenuItem>

            {/* Cambiar logo (solo rol 1 o rol 2) */}
            {puedeCambiarLogo && (
              <>
                <MenuItem
                  onClick={() => {
                    setLogoDialogOpen(true);
                    handleClose();
                  }}
                  sx={{ ...itemSurfaceSx, py: 1.2, px: 1.3 }}
                >
                  {t("common.profile.changeLogo")}
                </MenuItem>
              </>
            )}

            {/* Cerrar sesión */}
            <MenuItem
              onClick={handleLogout}
              sx={{
                ...itemSurfaceSx,
                py: 1.2,
                px: 1.3,
                color: theme.palette.mode === "dark" ? "#ffd8d6" : theme.palette.error.dark,
              }}
            >
              {t("common.profile.logout")}
            </MenuItem>
          </>
        )}
      </Menu>

      {/* DIALOG: Cambiar contraseña */}
      <ChangePasswordDialog
        open={passwordDialogOpen}
        setOpen={setPasswordDialogOpen}
        setMessage={setMessage}
      />

      {/* DIALOG: Cambiar logo */}
      <ChangeLogoDialog
        open={logoDialogOpen}
        setOpen={setLogoDialogOpen}
        setMessage={setMessage}
      />

      {/* Snackbar de feedback (SIEMPRE montado) */}
      <MessageSnackBar {...message} setMessage={setMessage} />
    </>
  );
};

export default ProfileMenu;
