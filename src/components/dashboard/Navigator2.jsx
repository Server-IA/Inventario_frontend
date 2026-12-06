/*=============================================================================
 Nombre del archivo : Navigator2.jsx
 Descripcion        : Componente de navegación principal del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-11-06 | 0.4.0   | Cesar Medina         | Retira módulos legacy de    |
 |            |         |                      | roles de usuario y deja     |
 |            |         |                      | solo el módulo Usuario.     |
 +------------+---------+----------------------+-----------------------------+
 | 2026-06-03 | 0.4.0   | Jeisson Sanchez      | Reestructuración de países. |
 +------------+---------+----------------------+-----------------------------+
 | 2026-06-06 | 0.4.0   | Jeisson Sanchez      | Ajuste i18n del módulo.     |
 +------------+---------+----------------------+-----------------------------+
 | 2026-06-06 | 0.4.0   | Jeisson Sanchez      | Corrección texto menú.      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Migra almacen y marca a     |
 |            |         |                      | src/features.               |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra localizacion          |
 |            |         |                      | geografica a src/features.  |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra pedido cotizacion     |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra inventario            |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra pedido                |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra orden compra          |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra reporte pedido        |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra reporte orden compra  |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra reporte factura       |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra reporte vencimiento   |
 |            |         |                      | de producto a src/features. |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra reporte kardex        |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra Kardex                |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Migra Usuario               |
 |            |         |                      | a src/features.             |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-05 | 0.4.0   | Cesar Medina         | Reemplaza imports estáticos |
 |            |         |                      | de imágenes públicas por    |
 |            |         |                      | rutas directas para tests.  |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-06 | 0.4.0   | Cesar Medina         | Ajusta las rutas de tarjetas|
 |            |         |                      | para respetar la base pública|
 |            |         |                      | de la aplicación.           |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Sincroniza la selección     |
 |            |         |                      | inicial del dashboard con   |
 |            |         |                      | la URL activa.              |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Retira la persistencia      |
 |            |         |                      | transicional de módulo y    |
 |            |         |                      | menú en localStorage.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import * as React from "react";
import {
  List,
  Box,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

import { alpha, useTheme } from "@mui/material/styles";
import { keyframes } from "@mui/system";
import moduleRegistry from "@/routes/moduleRegistry.js";
import { getDashboardMenuIconComponent } from "@/routes/dashboardMenuIconRegistry.js";
import {
  buildDashboardModulePath,
  getPathKey,
  resolveRouteSelection,
  toMenuKey,
} from "@/routes/dashboardRouting.js";
import MenuIcon from "@mui/icons-material/Menu";

const APPBAR_HEIGHT = 72;

const sidebarToBottom = keyframes`
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    border-radius: 0;
  }
  38% {
    transform: translate3d(0, 22px, 0) scale(0.965);
    border-radius: 18px;
  }
  100% {
    transform: translate3d(0, 0, 0) scale(1);
    border-radius: 18px 18px 0 0;
  }
`;

const bottomToSidebar = keyframes`
  0% {
    transform: translate3d(0, 0, 0) scale(1);
    border-radius: 18px 18px 0 0;
  }
  38% {
    transform: translate3d(0, -18px, 0) scale(0.97);
    border-radius: 18px;
  }
  100% {
    transform: translate3d(0, 0, 0) scale(1);
    border-radius: 0;
  }
`;

import { useTranslation } from "react-i18next";

export { buildPublicAssetUrl, cardImage } from "@/components/dashboard/dashboardAssets.js";

const components = moduleRegistry;

export default function Navigator2({
  menuItems = [],
  setMenuOpen,
  isAuthenticated,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobileView = useMediaQuery(theme.breakpoints.down("sm"));
  const location = useLocation();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === "dark";
  const [navAnimation, setNavAnimation] = React.useState("none");
  const prevIsMobileRef = React.useRef(isMobileView);

  // ===== TOKENS VISUALES =====
  const sidebarBg = isDark
    ? alpha(theme.palette.background.paper, 0.98)
    : "#E7F6F7";

  const dividerColor = alpha(isDark ? "#fff" : "#000", 0.08);

  const hoverBg = isDark
    ? alpha("#FFFFFF", 0.06)
    : alpha(theme.palette.primary.main, 0.06);

  const selectedBg = isDark
    ? alpha("#FFFFFF", 0.15)
    : alpha(theme.palette.primary.main, 0.12);

  const selectedColor = isDark ? "#FFFFFF" : theme.palette.primary.dark;

  const selectedBar = theme.palette.primary.main;

  // ===== HELPERS =====
  const toKey = toMenuKey;

  const openModuleRoute = React.useCallback(
    (key, parentMenuId, options) => {
      navigate(buildDashboardModulePath(key, parentMenuId), options);
    },
    [navigate],
  );

  // ===== ESTADOS =====
  const [selectedMenu, setSelectedMenu] = React.useState(null);
  const [open, setOpen] = React.useState(() =>
    JSON.parse(localStorage.getItem("sidebarOpen") ?? "true"),
  );

  const applyResolvedSelection = React.useCallback(
    (items, resolvedSelection) => {
      if (!resolvedSelection) {
        setSelectedMenu(null);
        return false;
      }

      setSelectedMenu(resolvedSelection.selectedMenu);

      if (resolvedSelection.showSubmenu) {
        const menuToOpen = items.find(
          (item) => toKey(item.id) === resolvedSelection.parentMenuId,
        );

        if (!menuToOpen?.children?.length) {
          return false;
        }

        return true;
      }

      if (!resolvedSelection.activeModule || !components[resolvedSelection.activeModule]) {
        return false;
      }

      return true;
    },
    [],
  );

  // ===== HANDLERS =====
  const handleMenuClick = (menuId) => {
    const key = toKey(menuId);

    setSelectedMenu(key);
    const menu = menuItems.find((item) => toKey(item.id) === key);

    if (menu?.children?.length) {
      navigate(`/${key}`);
    } else {
      openModuleRoute(key, key);
    }
  };

  const handleSubMenuClick = (subMenuId, parentMenuId) => {
    const key = toKey(subMenuId);

    setSelectedMenu(toKey(parentMenuId));
    openModuleRoute(key, parentMenuId);
  };

  const toggleDrawer = () => {
    const newOpen = !open;
    setOpen(newOpen);
    setMenuOpen?.(newOpen);
    localStorage.setItem("sidebarOpen", JSON.stringify(newOpen));
  };

  // ===== EFECTOS =====
  React.useEffect(() => {
    setMenuOpen?.(open);
  }, [open, setMenuOpen]);

  React.useEffect(() => {
    if (prevIsMobileRef.current === isMobileView) return;
    setNavAnimation(
      isMobileView
        ? `${sidebarToBottom} 520ms cubic-bezier(0.22, 1, 0.36, 1)`
        : `${bottomToSidebar} 520ms cubic-bezier(0.22, 1, 0.36, 1)`,
    );
    prevIsMobileRef.current = isMobileView;
  }, [isMobileView]);

  React.useEffect(() => {
    if (!isAuthenticated || menuItems.length === 0) return;

    const resolvedFromPath = resolveRouteSelection(menuItems, location.pathname);
    if (applyResolvedSelection(menuItems, resolvedFromPath)) {
      return;
    }

    const routeKey = getPathKey(location.pathname);
    if (!routeKey) {
      setSelectedMenu(null);
      return;
    }

    const menuToOpen = menuItems[0];

    if (!menuToOpen) return;

    setSelectedMenu(toKey(menuToOpen.id));
    if (menuToOpen.children?.length) {
      navigate(`/${toKey(menuToOpen.id)}`, { replace: true });
      return;
    }

    openModuleRoute(toKey(menuToOpen.id), toKey(menuToOpen.id), { replace: true });
  }, [
    applyResolvedSelection,
    isAuthenticated,
    location.pathname,
    menuItems,
    navigate,
    openModuleRoute,
  ]);

  React.useEffect(() => {
    if (!isAuthenticated || menuItems.length === 0) {
      return;
    }

    const resolvedFromPath = resolveRouteSelection(menuItems, location.pathname);
    applyResolvedSelection(menuItems, resolvedFromPath);
  }, [applyResolvedSelection, isAuthenticated, location.pathname, menuItems]);

  if (!isAuthenticated) return null;

  return (
    <Box
      sx={{
        position: "fixed",
        top: { xs: "auto", sm: `calc(${APPBAR_HEIGHT}px - 7px)` },
        bottom: { xs: 0, sm: "auto" },
        left: 0,
        width: { xs: "100%", sm: open ? 220 : 70, md: open ? 250 : 70 },
        height: { xs: 72, sm: `calc(100vh - ${APPBAR_HEIGHT - 1}px)` },
        bgcolor: sidebarBg,
        borderRight: { xs: "none", sm: `1px solid ${dividerColor}` },
        borderTop: { xs: `1px solid ${dividerColor}`, sm: "none" },
        transition:
          "width 0.52s cubic-bezier(0.22, 1, 0.36, 1), height 0.52s cubic-bezier(0.22, 1, 0.36, 1), top 0.52s cubic-bezier(0.22, 1, 0.36, 1), bottom 0.52s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.52s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.52s cubic-bezier(0.22, 1, 0.36, 1)",
        zIndex: 1200,
        display: "flex",
        flexDirection: { xs: "row", sm: "column" },
        borderRadius: { xs: "18px 18px 0 0", sm: 0 },
        boxShadow: {
          xs: "0 -10px 24px rgba(0,0,0,0.12)",
          sm: "none",
        },
        animation: navAnimation,
        transformOrigin: { xs: "bottom center", sm: "left center" },
        willChange: "width, height, top, bottom, transform, border-radius",
      }}
    >
      <Box
        onClick={toggleDrawer}
        sx={{
          display: { xs: "none", sm: "flex" },
          alignItems: "center",
          gap: 1,
          px: 2,
          py: 1.5,
          borderBottom: `1px solid ${dividerColor}`,
          cursor: "pointer",
        }}
      >
        <MenuIcon />
        {open && (
          <Typography variant="h6" fontWeight={800}>
            Menú
          </Typography>
        )}
      </Box>

      <List
        sx={{
          px: { xs: 0.5, sm: 1 },
          py: { xs: 0.5, sm: 1 },
          flex: 1,
          overflowY: { xs: "hidden", sm: "auto" },
          overflowX: { xs: "auto", sm: "hidden" },
          display: { xs: "flex", sm: "block" },
          alignItems: "stretch",
        }}
      >
        {menuItems.map(({ id, text, icon }) => {
          const key = toKey(id);
          const selected = selectedMenu === key;
          const MenuIconComponent = getDashboardMenuIconComponent(icon);

          return (
            <ListItem
              key={key}
              disablePadding
              sx={{
                width: {
                  xs: `${100 / Math.max(menuItems.length || 1, 1)}%`,
                  sm: "100%",
                },
                minWidth: { xs: 64, sm: "auto" },
                flex: { xs: 1, sm: "unset" },
              }}
            >
              <ListItemButton
                selected={selected}
                onClick={() => handleMenuClick(id)}
                sx={{
                  borderRadius: 2,
                  mx: { xs: 0.25, sm: 1 },
                  my: { xs: 0, sm: 0.5 },
                  minHeight: { xs: 56, sm: "auto" },
                  justifyContent: {
                    xs: "center",
                    sm: open ? "flex-start" : "center",
                  },
                  flexDirection: { xs: "column", sm: "row" },
                  "&:hover": { bgcolor: hoverBg },
                  "&.Mui-selected": {
                    bgcolor: selectedBg,
                    color: selectedColor,
                    "& .MuiListItemIcon-root": {
                      color: selectedColor,
                    },
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      left: { xs: 8, sm: 0 },
                      right: { xs: 8, sm: "auto" },
                      top: { xs: 0, sm: 6 },
                      bottom: { xs: "auto", sm: 6 },
                      height: { xs: 3.5, sm: "auto" },
                      width: { xs: "auto", sm: 3.5 },
                      borderRadius: { xs: "0 0 3px 3px", sm: "0 3px 3px 0" },
                      backgroundColor: selectedBar,
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: theme.palette.text.primary,
                    minWidth: 0,
                    mr: { xs: 0, sm: open ? 2 : 0 },
                    mb: { xs: 0.25, sm: 0 },
                    justifyContent: "center",
                  }}
                >
                    <MenuIconComponent />
                </ListItemIcon>

                {open && (
                  <ListItemText
                    primary={t(text)}
                    primaryTypographyProps={{
                      fontWeight: 600,
                      fontSize: { xs: "0.65rem", sm: "1rem" },
                      textAlign: "center",
                    }}
                    sx={{ display: { xs: "none", sm: "block" } }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
}
