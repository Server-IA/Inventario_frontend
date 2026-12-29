/*=============================================================================
 Nombre del archivo : AppBarComponent.jsx
 Descripcion        : Barra superior principal con tema, idioma y acceso al perfil.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-05-08 | 0.4.0   | Cesar Medina         | Creación del archivo.       |
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Migra navegación pública    |
 |            |         |                      | a rutas reales.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Retira props legadas del    |
 |            |         |                      | router manual anterior.     |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-11 | 0.5.0   | Cesar Medina         | Muestra empresa y rol       |
 |            |         |                      | activos en la barra superior|
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * @module AppBarComponent
 * @description Renderiza la barra superior principal de la aplicación e integra
 * navegación pública, selector de idioma, cambio de tema y menú de perfil.
 */
import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Button,
  Typography,
  Switch,
  Box,
  Tooltip,
  FormControlLabel,
  useMediaQuery,
  Menu,
  MenuItem,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useTheme, alpha } from "@mui/material/styles";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import TranslateIcon from "@mui/icons-material/Translate";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";

import ContextSelectorMenu from "@/features/perfil/ContextSelectorMenu.jsx";
import ProfileMenu from "@/features/perfil/ProfileMenu.jsx";
import { hasValidToken } from "@/lib/auth.js";
import { useThemeToggle } from "./ThemeToggleProvider";

const APPBAR_GREEN = "#114232";
const APPBAR_HEIGHT = 72;

// Rutas donde NO quieres mostrar Login/Register
const HIDE_AUTH_BTNS_ROUTES = [
  "/seguridad/form-registro-persona",
  "/seguridad/form-registro-empresa",
  "/registro/persona",
  "/registro/empresa",
];

export default function AppBarComponent({
  isAuthenticated,
  setIsAuthenticated,
}) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleTheme, darkMode } = useThemeToggle();
  const theme = useTheme();
  const isCompact = useMediaQuery(theme.breakpoints.down("md"));
  const [languageAnchorEl, setLanguageAnchorEl] = useState(null);
  const currentLanguage = String(i18n.resolvedLanguage || i18n.language || "es")
    .toLowerCase()
    .startsWith("en")
    ? "en"
    : "es";

  const BASE_PATH =
    (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) ||
    process.env.PUBLIC_URL ||
    "/";
  const LOGO_SRC = `${BASE_PATH.replace(/\/+$/, "")}/images/Icono.webp`;

  const handleGoHome = () => {
    navigate("/");
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const handleRegister = () => {
    navigate("/registro");
  };

  const openLanguageMenu = (event) => {
    setLanguageAnchorEl(event.currentTarget);
  };

  const closeLanguageMenu = () => {
    setLanguageAnchorEl(null);
  };

  const handleLanguageChange = (language) => {
    localStorage.setItem("preferredLanguage", language);
    i18n.changeLanguage(language);
    closeLanguageMenu();
  };

  // Mostrar UI de perfil si:
  // - está autenticado
  // - o hay una sesión válida en localStorage (por recarga)
  // - o está en un formulario de registro (para ocultar Login/Register)
  const hasSession = hasValidToken();

  const showProfileUI =
    isAuthenticated || hasSession || HIDE_AUTH_BTNS_ROUTES.includes(location.pathname);

  return (
    <AppBar
      position="fixed"
      sx={{
        width: "100%",
        backgroundColor: APPBAR_GREEN,
        borderRadius: 0,
      }}
    >
      <Toolbar
        sx={{
          minHeight: isCompact && showProfileUI ? "auto" : `${APPBAR_HEIGHT}px`,
          gap: { xs: 1, sm: 1.5 },
          py: isCompact && showProfileUI ? 1 : 0,
          flexWrap: isCompact && showProfileUI ? "wrap" : "nowrap",
          alignItems: isCompact && showProfileUI ? "center" : "stretch",
        }}
      >
        {/* Logo / Título */}
        {!showProfileUI ? (
          <Button
            onClick={handleGoHome}
            color="inherit"
            startIcon={
              <Box
                component="img"
                src={LOGO_SRC}
                alt="Inventario Usco"
                sx={{ width: 28, height: 28, objectFit: "contain" }}
              />
            }
            sx={{
              mr: "auto",
              textTransform: "none",
              fontSize: 22,
              fontWeight: 700,
              px: 1,
              gap: 1,
            }}
          >
            Inventario Usco
          </Button>
        ) : (
          <Box
            sx={{
              mr: "auto",
              minWidth: 0,
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              flex: isCompact ? "1 1 auto" : "0 1 auto",
              width: isCompact ? "auto" : undefined,
              maxWidth: isCompact ? "calc(100% - 120px)" : undefined,
            }}
          >
            <Box
              component="img"
              src={LOGO_SRC}
              alt="Inventario Usco"
              sx={{ width: 28, height: 28, objectFit: "contain" }}
            />
            <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  lineHeight: 1.05,
                  fontSize: isCompact ? { xs: "1rem", sm: "1.05rem" } : { md: "1.2rem", lg: "1.25rem" },
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                component="span"
              >
                Inventario Usco
              </Typography>
            </Box>
          </Box>
        )}

        {isCompact ? (
          <Box
            sx={{
              ml: "auto",
              display: "flex",
              alignItems: "center",
              gap: 0.25,
              flexShrink: 0,
            }}
          >
            <Tooltip title={darkMode ? t("common.theme.dark") : t("common.theme.light")}>
              <Switch
                checked={darkMode}
                onChange={toggleTheme}
                sx={{
                  ml: { xs: 0.25, sm: 0.5 },
                  mr: { xs: 0.25, sm: 0.5 },
                  width: 44,
                  height: 24,
                  padding: 0,
                  "& .MuiSwitch-switchBase": {
                    padding: 0.3,
                    "&.Mui-checked": {
                      transform: "translateX(20px)",
                      color: "#fff",
                      "& + .MuiSwitch-track": {
                        backgroundColor: theme.palette.primary.main,
                        opacity: 1,
                      },
                    },
                  },
                  "& .MuiSwitch-thumb": {
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                  },
                  "& .MuiSwitch-track": {
                    borderRadius: 20,
                    backgroundColor: alpha(theme.palette.common.white, 0.5),
                    opacity: 1,
                  },
                }}
                icon={<Brightness7Icon sx={{ fontSize: 20 }} />}
                checkedIcon={<DarkModeIcon sx={{ fontSize: 20 }} />}
              />
            </Tooltip>

            <Button
              color="inherit"
              onClick={openLanguageMenu}
              startIcon={null}
              endIcon={null}
              aria-controls={languageAnchorEl ? "language-menu" : undefined}
              aria-haspopup="true"
              aria-expanded={languageAnchorEl ? "true" : undefined}
              sx={{
                minWidth: 34,
                px: 0.6,
                py: 0.45,
                textTransform: "none",
                fontWeight: 600,
                letterSpacing: 0.2,
                borderRadius: 999,
                border: `1px solid ${alpha(theme.palette.common.white, 0.12)}`,
                backgroundColor: alpha(theme.palette.common.white, 0.035),
                color: alpha(theme.palette.common.white, 0.92),
                boxShadow: "none",
                transition: theme.transitions.create(
                  ["background-color", "border-color", "color"],
                  {
                    duration: theme.transitions.duration.shorter,
                  }
                ),
                "&:hover": {
                  backgroundColor: alpha(theme.palette.common.white, 0.08),
                  borderColor: alpha(theme.palette.common.white, 0.18),
                  boxShadow: "none",
                },
              }}
            >
              {currentLanguage.toUpperCase()}
            </Button>

            {showProfileUI ? (
              <ProfileMenu
                setIsAuthenticated={setIsAuthenticated}
                compact={isCompact}
              />
            ) : null}
          </Box>
        ) : (
          <FormControlLabel
            control={
              <Switch
                checked={darkMode}
                onChange={toggleTheme}
                sx={{
                  width: 44,
                  height: 24,
                  padding: 0,
                  "& .MuiSwitch-switchBase": {
                    padding: 0.3,
                    "&.Mui-checked": {
                      transform: "translateX(20px)",
                      color: "#fff",
                      "& + .MuiSwitch-track": {
                        backgroundColor: theme.palette.primary.main,
                        opacity: 1,
                      },
                    },
                  },
                  "& .MuiSwitch-thumb": {
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                  },
                  "& .MuiSwitch-track": {
                    borderRadius: 20,
                    backgroundColor: alpha(theme.palette.common.white, 0.5),
                    opacity: 1,
                  },
                }}
                icon={<Brightness7Icon sx={{ fontSize: 20 }} />}
                checkedIcon={<DarkModeIcon sx={{ fontSize: 20 }} />}
              />
            }
            label={darkMode ? t("common.theme.dark") : t("common.theme.light")}
            labelPlacement="start"
            sx={{
              ml: 2,
              mr: 2,
              color: "inherit",
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              "& .MuiFormControlLabel-label": { fontWeight: 600 },
            }}
          />
        )}

        {!isCompact && (
          <Button
            color="inherit"
            onClick={openLanguageMenu}
            startIcon={<TranslateIcon />}
            endIcon={<KeyboardArrowDownIcon />}
            aria-controls={languageAnchorEl ? "language-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={languageAnchorEl ? "true" : undefined}
            sx={{
              mr: showProfileUI ? 1 : 0,
              minWidth: 68,
              px: 1.25,
              py: 0.45,
              textTransform: "none",
              fontWeight: 600,
              letterSpacing: 0.2,
              borderRadius: 999,
              border: `1px solid ${alpha(theme.palette.common.white, 0.12)}`,
              backgroundColor: alpha(theme.palette.common.white, 0.035),
              color: alpha(theme.palette.common.white, 0.92),
              boxShadow: "none",
              transition: theme.transitions.create(
                ["background-color", "border-color", "color"],
                {
                  duration: theme.transitions.duration.shorter,
                }
              ),
              "&:hover": {
                backgroundColor: alpha(theme.palette.common.white, 0.08),
                borderColor: alpha(theme.palette.common.white, 0.18),
                boxShadow: "none",
              },
              "& .MuiButton-startIcon": {
                mr: 0.55,
                "& svg": {
                  fontSize: 17,
                  opacity: 0.82,
                },
              },
              "& .MuiButton-endIcon": {
                ml: 0.2,
                "& svg": {
                  fontSize: 18,
                  opacity: 0.72,
                },
              },
            }}
          >
            {currentLanguage.toUpperCase()}
          </Button>
        )}
        <Menu
          id="language-menu"
          anchorEl={languageAnchorEl}
          open={Boolean(languageAnchorEl)}
          onClose={closeLanguageMenu}
        >
          <MenuItem
            selected={currentLanguage === "es"}
            onClick={() => handleLanguageChange("es")}
            sx={{ minWidth: 180, display: "flex", justifyContent: "space-between", gap: 2 }}
          >
            <span>{`${t("common.language.spanish")} (ES)`}</span>
            {currentLanguage === "es" ? <CheckIcon fontSize="small" /> : null}
          </MenuItem>
          <MenuItem
            selected={currentLanguage === "en"}
            onClick={() => handleLanguageChange("en")}
            sx={{ minWidth: 180, display: "flex", justifyContent: "space-between", gap: 2 }}
          >
            <span>{`${t("common.language.english")} (EN)`}</span>
            {currentLanguage === "en" ? <CheckIcon fontSize="small" /> : null}
          </MenuItem>
        </Menu>

        {!showProfileUI ? (
          <>
            {!isCompact && (
              <Button color="inherit" onClick={handleLogin}>
                {t("auth.actions.login")}
              </Button>
            )}
            {!isCompact && (
              <Button color="inherit" onClick={handleRegister}>
                {t("auth.actions.register")}
              </Button>
            )}
          </>
        ) : (
          <>
            <Box
              sx={{
                width: isCompact ? "100%" : "auto",
                order: isCompact ? 3 : 0,
                mt: isCompact ? 0.25 : 0,
              }}
            >
              <ContextSelectorMenu compact={isCompact} fullWidth={isCompact} />
            </Box>
            {!isCompact && (
              <ProfileMenu
                setIsAuthenticated={setIsAuthenticated}
                compact={isCompact}
              />
            )}
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
