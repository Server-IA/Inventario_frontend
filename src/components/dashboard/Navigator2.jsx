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
  Divider,
  List,
  Box,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Grid,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

import { alpha, useTheme } from "@mui/material/styles";
import { keyframes } from "@mui/system";
import moduleRegistry from "@/routes/moduleRegistry.js";
import {
  buildDashboardModulePath,
  getPathKey,
  resolveRouteSelection,
  toMenuKey,
} from "@/routes/dashboardRouting.js";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SecurityIcon from "@mui/icons-material/Security";
import MenuIcon from "@mui/icons-material/Menu";
import HistoryToggleOffIcon from "@mui/icons-material/HistoryToggleOff";
import CategoryIcon from "@mui/icons-material/Category";
import TimelineIcon from "@mui/icons-material/Timeline";
import VerifiedIcon from "@mui/icons-material/Verified";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import FunctionsIcon from "@mui/icons-material/Functions";
import SyncAltIcon from "@mui/icons-material/SyncAlt";
import TuneIcon from "@mui/icons-material/Tune";
import DonutSmallIcon from "@mui/icons-material/DonutSmall";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import AppsIcon from "@mui/icons-material/Apps";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import BadgeIcon from "@mui/icons-material/Badge";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import StraightenIcon from "@mui/icons-material/Straighten";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";
import DevicesOtherIcon from "@mui/icons-material/DevicesOther";
import TimelineOutlinedIcon from "@mui/icons-material/TimelineOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import ReceiptIcon from "@mui/icons-material/Receipt";
import GroupWorkIcon from "@mui/icons-material/GroupWork";
import SetMealIcon from "@mui/icons-material/SetMeal";
import BrandingWatermarkIcon from "@mui/icons-material/BrandingWatermark";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PublicIcon from "@mui/icons-material/Public";
import LanguageIcon from "@mui/icons-material/Language";
import PersonIcon from "@mui/icons-material/Person";
import SlideshowIcon from "@mui/icons-material/Slideshow";
import CategoryTwoToneIcon from "@mui/icons-material/CategoryTwoTone";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import DashboardCustomizeIcon from "@mui/icons-material/DashboardCustomize";
import ViewQuiltIcon from "@mui/icons-material/ViewQuilt";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import ViewComfyIcon from "@mui/icons-material/ViewComfy";
import InventoryIcon from "@mui/icons-material/Inventory";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";
import DomainAddIcon from "@mui/icons-material/DomainAdd";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import DevicesFoldIcon from "@mui/icons-material/DevicesFold";
import ChangeCircleIcon from "@mui/icons-material/ChangeCircle";
import EventRepeatIcon from "@mui/icons-material/EventRepeat";
import AutoAwesomeMosaicIcon from "@mui/icons-material/AutoAwesomeMosaic";
import ConstructionIcon from "@mui/icons-material/Construction";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import WarehouseIcon from "@mui/icons-material/Warehouse";
import AppSettingsAltIcon from "@mui/icons-material/AppSettingsAlt";
import ThunderstormIcon from "@mui/icons-material/Thunderstorm";
import ChecklistIcon from "@mui/icons-material/Checklist";
import VillaIcon from "@mui/icons-material/Villa";
import BusinessIcon from "@mui/icons-material/Business";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import BusinessCenterOutlinedIcon from "@mui/icons-material/BusinessCenterOutlined";
import ConnectWithoutContactIcon from "@mui/icons-material/ConnectWithoutContact";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import RequestPageIcon from "@mui/icons-material/RequestPage";
import KeyIcon from "@mui/icons-material/Key";
import AutoModeIcon from "@mui/icons-material/AutoMode";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AssessmentIcon from "@mui/icons-material/Assessment";
import ViewAgendaIcon from "@mui/icons-material/ViewAgenda";
import ViewStreamIcon from "@mui/icons-material/ViewStream";
import SwipeIcon from "@mui/icons-material/Swipe";
import SchemaIcon from "@mui/icons-material/Schema";
import ThermostatIcon from "@mui/icons-material/Thermostat";
import HistoryIcon from "@mui/icons-material/History";
import SensorsIcon from "@mui/icons-material/Sensors";
import MapIcon from "@mui/icons-material/Map";
import SplitscreenIcon from "@mui/icons-material/Splitscreen";
import SpeedIcon from "@mui/icons-material/Speed";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import ViewWeekIcon from "@mui/icons-material/ViewWeek";
import LockClockIcon from "@mui/icons-material/LockClock";
import ListAltIcon from "@mui/icons-material/ListAlt";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import PriceChangeIcon from "@mui/icons-material/PriceChange";
import SpaceDashboardIcon from "@mui/icons-material/SpaceDashboard";
import EventSeatIcon from "@mui/icons-material/EventSeat";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import ListIcon from "@mui/icons-material/List";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import WidgetsIcon from "@mui/icons-material/Widgets";
import NotificationsIcon from "@mui/icons-material/Notifications";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import PlaylistAddCheckIcon from "@mui/icons-material/PlaylistAddCheck";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ReorderIcon from "@mui/icons-material/Reorder";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import ColorizeIcon from "@mui/icons-material/Colorize";
import EventNoteIcon from "@mui/icons-material/EventNote";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import StackedLineChartIcon from "@mui/icons-material/StackedLineChart";
import ChangeHistoryIcon from "@mui/icons-material/ChangeHistory";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ViewCarouselIcon from "@mui/icons-material/ViewCarousel";
import FactoryIcon from "@mui/icons-material/Factory";
import InventoryOutlinedIcon from "@mui/icons-material/InventoryOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";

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

// no tocar el orden de importaciÃ³n de los componentes

import { useTranslation } from "react-i18next";
import { es } from "date-fns/locale";

export { buildPublicAssetUrl, cardImage } from "@/components/dashboard/dashboardAssets.js";

const icons = {
  AccountBoxIcon: <AccountBoxIcon />,
  HistoryToggleOff: <HistoryToggleOffIcon />,
  Category: <CategoryIcon />,
  Timeline: <TimelineIcon />,
  Verified: <VerifiedIcon />,
  ToggleOn: <ToggleOnIcon />,
  Functions: <FunctionsIcon />,
  SyncAlt: <SyncAltIcon />,
  Tune: <TuneIcon />,
  DonutSmall: <DonutSmallIcon />,
  AdminPanelSettings: <AdminPanelSettingsIcon />,
  Apps: <AppsIcon />,
  CurrencyExchange: <CurrencyExchangeIcon />,
  FactCheck: <FactCheckIcon />,
  Badge: <BadgeIcon />,
  ViewModule: <ViewModuleIcon />,
  Straighten: <StraightenIcon />,
  PersonPinCircle: <PersonPinCircleIcon />,
  DevicesOther: <DevicesOtherIcon />,
  TimelineOutlined: <TimelineOutlinedIcon />,
  CategoryOutlined: <CategoryOutlinedIcon />,
  BusinessCenter: <BusinessCenterIcon />,
  ReceiptLong: <ReceiptLongIcon />,
  RequestQuote: <RequestQuoteIcon />,
  Receipt: <ReceiptIcon />,
  GroupWork: <GroupWorkIcon />,
  SetMeal: <SetMealIcon />,
  BrandingWatermark: <BrandingWatermarkIcon />,
  NotificationsActive: <NotificationsActiveIcon />,
  Public: <PublicIcon />,
  Language: <LanguageIcon />,
  Person: <PersonIcon />,
  Slideshow: <SlideshowIcon />,
  CategoryTwoTone: <CategoryTwoToneIcon />,
  Inventory2: <Inventory2Icon />,
  DashboardCustomize: <DashboardCustomizeIcon />,
  ViewQuilt: <ViewQuiltIcon />,
  MonetizationOn: <MonetizationOnIcon />,
  ViewComfy: <ViewComfyIcon />,
  Inventory: <InventoryIcon />,
  PrecisionManufacturing: <PrecisionManufacturingIcon />,
  NotificationsNone: <NotificationsNoneIcon />,
  PrecisionManufacturingOutlined: <PrecisionManufacturingOutlinedIcon />,
  DomainAdd: <DomainAddIcon />,
  StraightenOutlined: <StraightenOutlinedIcon />,
  DevicesFold: <DevicesFoldIcon />,
  ChangeCircle: <ChangeCircleIcon />,
  EventRepeat: <EventRepeatIcon />,
  AutoAwesomeMosaic: <AutoAwesomeMosaicIcon />,
  Construction: <ConstructionIcon />,
  CalendarMonth: <CalendarMonthIcon />,
  Warehouse: <WarehouseIcon />,
  AppSettingsAlt: <AppSettingsAltIcon />,
  Thunderstorm: <ThunderstormIcon />,
  Checklist: <ChecklistIcon />,
  Villa: <VillaIcon />,
  Business: <BusinessIcon />,
  TaskAlt: <TaskAltIcon />,
  BusinessCenterOutlined: <BusinessCenterOutlinedIcon />,
  ConnectWithoutContact: <ConnectWithoutContactIcon />,
  LocationCity: <LocationCityIcon />,
  RequestPage: <RequestPageIcon />,
  Key: <KeyIcon />,
  AutoMode: <AutoModeIcon />,
  TrendingUp: <TrendingUpIcon />,
  LocalShipping: <LocalShippingIcon />,
  Assessment: <AssessmentIcon />,
  ViewAgenda: <ViewAgendaIcon />,
  ViewStream: <ViewStreamIcon />,
  Swipe: <SwipeIcon />,
  Schema: <SchemaIcon />,
  Thermostat: <ThermostatIcon />,
  History: <HistoryIcon />,
  Sensors: <SensorsIcon />,
  Map: <MapIcon />,
  Splitscreen: <SplitscreenIcon />,
  Speed: <SpeedIcon />,
  WorkHistory: <WorkHistoryIcon />,
  ViewWeek: <ViewWeekIcon />,
  LockClock: <LockClockIcon />,
  ListAlt: <ListAltIcon />,
  WaterDrop: <WaterDropIcon />,
  PriceChange: <PriceChangeIcon />,
  SpaceDashboard: <SpaceDashboardIcon />,
  EventSeat: <EventSeatIcon />,
  CheckBox: <CheckBoxIcon />,
  List: <ListIcon />,
  FormatListNumbered: <FormatListNumberedIcon />,
  SmartToy: <SmartToyIcon />,
  Widgets: <WidgetsIcon />,
  Notifications: <NotificationsIcon />,
  ShoppingCartCheckout: <ShoppingCartCheckoutIcon />,
  PlaylistAddCheck: <PlaylistAddCheckIcon />,
  ShoppingBag: <ShoppingBagIcon />,
  Reorder: <ReorderIcon />,
  ShoppingBasket: <ShoppingBasketIcon />,
  MyLocation: <MyLocationIcon />,
  Colorize: <ColorizeIcon />,
  EventNote: <EventNoteIcon />,
  PersonOutline: <PersonOutlineIcon />,
  PeopleAlt: <PeopleAltIcon />,
  AutoGraph: <AutoGraphIcon />,
  StackedLineChart: <StackedLineChartIcon />,
  ChangeHistory: <ChangeHistoryIcon />,
  LocationOn: <LocationOnIcon />,
  ViewCarousel: <ViewCarouselIcon />,
  Factory: <FactoryIcon />,
  InventoryOutlined: <InventoryOutlinedIcon />,
  ListAltOutlined: <ListAltOutlinedIcon />,
  Security: <SecurityIcon />,
  Description: <DescriptionOutlinedIcon />,
};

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
                  {icons[icon] || <AppsIcon />}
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
