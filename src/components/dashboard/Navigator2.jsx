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
import { useNavigate } from "react-router-dom";

import { alpha, useTheme } from "@mui/material/styles";
import { keyframes } from "@mui/system";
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
import Modulo from "@/features/modulo/Modulo.jsx";

import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";

const APPBAR_HEIGHT = 72;

export const buildPublicAssetUrl = (
  assetPath,
  basePath =
    (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) ||
    process.env.PUBLIC_URL ||
    "/",
) => {
  const normalizedBase = String(basePath || "/").replace(/\/+$/, "");
  const normalizedAssetPath = String(assetPath || "").replace(/^\/+/, "");

  return `${normalizedBase}/${normalizedAssetPath}`.replace(/^\/\//, "/");
};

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

import axios from "../axiosConfig.js";
import { useTranslation } from "react-i18next";
import CategoriaEstado from "@/features/categoria-estado/CategoriaEstado.jsx";
import Persona from "@/features/persona/Persona.jsx";
import LocalizacionGeografica from "@/features/localizacion-geografica/LocalizacionGeografica.jsx";
import Presentacionproducto from "@/features/presentacion-producto/PresentacionProducto.jsx";
import Produccion from "@/features/produccion/Produccion.jsx";
import Empresa from "@/features/empresa/Empresa.jsx";
import Producto from "@/features/producto/Producto.jsx";
import ProductoCategoria from "@/features/producto-categoria/ProductoCategoria.jsx";
import Almacen from "@/features/almacen/Almacen.jsx";
import Espacio from "@/features/espacio/Espacio.jsx";
import Bloque from "@/features/bloque/Bloque.jsx";
import Sede from "@/features/sede/Sede.jsx";
import Marca from "@/features/marca/Marca.jsx";
import Unidad from "@/features/unidad/Unidad.jsx";
import TipoMovimiento from "@/features/tipo-movimiento/TipoMovimiento.jsx";
import TipoProduccion from "@/features/tipo-produccion/TipoProduccion.jsx";
import Presentacion from "@/features/presentacion/Presentacion.jsx";
import TipoBloque from "@/features/tipo-bloque/TipoBloque.jsx";
import TipoSedes from "@/features/tipo-sede/TipoSede.jsx";
import TipoEspacio from "@/features/tipo-espacio/TipoEspacio.jsx";
import Pedido from "@/features/pedido/Pedido.jsx";
import Kardex from "@/features/kardex/Kardex.jsx";
import Rol from "@/features/rol/Rol.jsx";
import TipoIdentificacion from "@/features/tipo-identificacion/TipoIdentificacion.jsx";
import Proveedor from "@/features/proveedor/Proveedor.jsx";
import MediaCard from "@/features/media-card/MediaCard.jsx";
import OrdenCompra from "@/features/orden-compra/OrdenCompra.jsx";
import Ocupacion from "@/features/ocupacion/Ocupacion.jsx";
import EvaluacionItem from "@/features/evaluacion-item/EvaluacionItem.jsx";
import Grupo from "@/features/grupo/Grupo.jsx";
import Movimiento from "@/features/movimiento/Movimiento.jsx";
import Proceso from "@/features/proceso/Proceso.jsx";
import Ingrediente from "@/features/ingrediente/Ingrediente.jsx";
import Seccion from "@/features/seccion/Seccion.jsx";
import Subseccion from "@/features/subseccion/Subseccion.jsx";
import TipoInventario from "@/features/tipo-inventario/TipoInventario.jsx";
import Inventario from "@/features/inventario/Inventario.jsx";
import IngredientePresentacionProducto from "@/features/ingrediente-presentacion-producto/IngredientePresentacionProducto.jsx";
import TipoEvaluacion from "@/features/tipo-evaluacion/TipoEvaluacion.jsx";
import ReportePedido from "@/features/re-pedido/ReportePedido.jsx";
import ReporteKardex from "@/features/re-kardex/ReporteKardex.jsx";
import ReporteProductoVencimiento from "@/features/re-producto-vencimiento/ReporteProductoVencimiento.jsx";
import ReporteOrdenCompra from "@/features/re-orden-compra/ReporteOrdenCompra.jsx";
import ReporteFactura from "@/features/re-factura/ReporteFactura.jsx";
import TipoUnidad from "@/features/tipo-unidad/TipoUnidad.jsx";
import TipoCostoIndirecto from "@/features/costos/tipo-costo-indirecto/TipoCostoIndirecto.jsx";
import CostoIndirecto from "@/features/costos/costo-indirecto/CostoIndirecto.jsx";
import CategoriaActividad from "@/features/categoria-actividad/CategoriaActividad.jsx";
import Estado from "@/features/estado/Estado.jsx";
import PedidoCotizacion from "@/features/pedido-cotizacion/PedidoCotizacion.jsx";
import Usuario from "@/features/usuario/Usuario.jsx";
import EmpresaRol from "@/features/empresa-rol/EmpresaRol.jsx";
import { es } from "date-fns/locale";

export const cardImage = (name, basePath) =>
  buildPublicAssetUrl(`images/cards/${name}`, basePath);
const img1 = cardImage("1.jpg");
const img2 = cardImage("2.jpg");
const img3 = cardImage("3.jpg");
const img4 = cardImage("4.jpg");
const img5 = cardImage("5.jpg");
const img6 = cardImage("6.jpg");
const img7 = cardImage("7.jpg");
const img8 = cardImage("8.jpg");
const img9 = cardImage("9.jpg");
const img10 = cardImage("10.jpg");
const persona = cardImage("persona.webp");
const rol = cardImage("rol.webp");
const tipo_identificacion = cardImage("tipo_identificacion.webp");
const empresa = cardImage("empresa.webp");
const tipo_evaluacion = cardImage("tipo_evaluacion.webp");
const pais = cardImage("pais.webp");
const departamento = cardImage("departamento.webp");
const municipio = cardImage("municipio.webp");
const tipo_sede = cardImage("tipo_sede.webp");
const sede = cardImage("sede.webp");
const tipo_bloque = cardImage("tipo_bloque.webp");
const bloque = cardImage("bloque.webp");
const grupo = cardImage("grupo.webp");
const tipo_espacio = cardImage("tipo_espacio.webp");
const espacio = cardImage("espacio.webp");
const almacen = cardImage("almacen.webp");
const seccion = cardImage("seccion.webp");
const subseccion = cardImage("subseccion.webp");
const tip_inventario = cardImage("tip_inventario.webp");
const inventario = cardImage("inventario.webp");
const ingredienteproductopresentacion = cardImage("ingredienteproductopresentacion.webp");
const presentacion_producto = cardImage("presentacion_producto.webp");
const presentacion = cardImage("presentacion.webp");
const producto_categoria = cardImage("producto_categoria.webp");
const marca = cardImage("marca.webp");
const ingrediente = cardImage("ingrediente.webp");
const tipo_produccion = cardImage("tipo_produccion.webp");
const produccion = cardImage("produccion.webp");
const proceso = cardImage("proceso.webp");
const tipo_movimiento = cardImage("tipo_movimiento.webp");
const movimiento = cardImage("movimiento.webp");
const unidad = cardImage("unidad.webp");
const productos = cardImage("productos.webp");
const proveedor = cardImage("proveedor.webp");
const pedido = cardImage("pedido.webp");
const orde_compra = cardImage("orde_compra.webp");
const kardexx = cardImage("kardexx.webp");
const ocupacion = cardImage("ocupacion.webp");
const r_pedidoo = cardImage("r_pedidoo.webp");
const r_kardexx = cardImage("r_kardexx.webp");
const r_factura = cardImage("r_factura.webp");
const prodcutos_vencidos = cardImage("prodcutos_vencidos.webp");
const r_orden_compra = cardImage("r_orden_compra.webp");
const pedido_coti = cardImage("pedido_coti.webp");
const rol_empresa = cardImage("rol_empresa.webp");
const tipo_unidad = cardImage("tipo_unidad.webp");
const categoria_estado = cardImage("categoria_estado.webp");
const estado = cardImage("estado.webp");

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

export const components = {
  modulo: Modulo,
  EmpresaRol: EmpresaRol,
  Usuario: Usuario,
  PedidoCotizacion: PedidoCotizacion,
  Estado: Estado,
  tipoidentificacion: TipoIdentificacion,
  roll: Rol,
  proveedor: Proveedor,
  localizacion_geografica: LocalizacionGeografica,
  almacen: Almacen,
  espacio: Espacio,
  tipo_espacio: TipoEspacio,
  bloque: Bloque,
  tipo_bloque: TipoBloque,
  tipo_sede: TipoSedes,
  sede: Sede,
  presentacion_producto: Presentacionproducto,
  presentacion: Presentacion,
  producto_categoria: ProductoCategoria,
  producto: Producto,
  produccion: Produccion,
  marca: Marca,
  unidad: Unidad,
  tipo_evaluacion: TipoEvaluacion,
  tipo_movimiento: TipoMovimiento,
  tipo_produccion: TipoProduccion,
  persona: Persona,
  pedido: Pedido,
  empresa: Empresa,
  kardex: Kardex,
  media_card: MediaCard,
  evaluacion_item: EvaluacionItem,
  OrdenCompra: OrdenCompra,
  Ocupacion: Ocupacion,
  grupo: Grupo,
  movimiento: Movimiento,
  Proceso: Proceso,
  ingrediente: Ingrediente,
  seccion: Seccion,
  subseccion: Subseccion,
  tipo_inventario: TipoInventario,
  Inventario: Inventario,
  IngredientePresentacionProducto: IngredientePresentacionProducto,
  RE_pedido: ReportePedido,
  RE_kardex: ReporteKardex,
  RE_pv: ReporteProductoVencimiento,
  RE_oc: ReporteOrdenCompra,
  RE_fc: ReporteFactura,
  tipo_unidad: TipoUnidad,
  "tipo-costo-indirecto": TipoCostoIndirecto,
  CostoIndirecto: CostoIndirecto,
  "categoria-actividad": CategoriaActividad,
  CategoriaEstado: CategoriaEstado,
  rol: Rol,
};

const moduleImages = {
  EmpresaRol: rol_empresa,
  Usuario: persona,
  PedidoCotizacion: pedido_coti,
  persona,
  rol,
  tipoidentificacion: tipo_identificacion,
  tipo_evaluacion,
  empresa,
  localizacion_geografica: pais,
  grupo,
  tipo_sede,
  sede,
  tipo_bloque,
  bloque,
  tipo_espacio,
  espacio,
  almacen,
  seccion: seccion,
  subseccion: subseccion,
  tipo_inventario: tip_inventario,
  Inventario: inventario,
  IngredientePresentacionProducto: ingredienteproductopresentacion,
  presentacion_producto,
  presentacion,
  producto_categoria,
  marca,
  ingrediente: ingrediente,
  tipo_produccion,
  produccion,
  Proceso: proceso,
  tipo_movimiento,
  movimiento: movimiento,
  unidad,
  producto: productos,
  proveedor,
  r_pedido: pedido,
  OrdenCompra: orde_compra,
  kardex: kardexx,
  Ocupacion: ocupacion,
  RE_pedido: r_pedidoo,
  RE_kardex: r_kardexx,
  RE_pv: prodcutos_vencidos,
  RE_oc: r_orden_compra,
  RE_fc: r_factura,
  media_card: img7,
  evaluacion_item: img2,
  pedido: pedido,
  tipo_unidad: tipo_unidad,
  CategoriaEstado: categoria_estado,
  Estado: estado,
};

export default function Navigator2({
  setCurrentModuleItem,
  setMenuOpen,
  isAuthenticated,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobileView = useMediaQuery(theme.breakpoints.down("sm"));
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

  const tileBorder = alpha(
    isDark ? "#FFFFFF" : theme.palette.primary.main,
    isDark ? 0.12 : 0.28,
  );

  const tileOverlayFrom = alpha("#000", isDark ? 0.05 : 0);
  const tileOverlayTo = alpha("#000", isDark ? 0.65 : 0.55);

  const tileTitleColor = isDark
    ? alpha("#fff", 0.95)
    : theme.palette.common.white;

  const tileTitleShadow = isDark
    ? "0 1px 2px rgba(0,0,0,.85)"
    : "0 1px 2px rgba(0,0,0,.45)";

  const tileIconBg = isDark
    ? alpha(theme.palette.primary.light, 0.22)
    : alpha("#fff", 0.75);

  const tileIconFg = isDark ? "#fff" : theme.palette.primary.dark;

  // ===== HELPERS =====
  const toKey = (x) => String(x ?? "").trim();
  const normalizeTipo = (t) => (t === "movil" ? "movil" : "web");
  const renderComponent = (key) => {
    const Component = components[key];
    setCurrentModuleItem(Component ? <Component /> : null);
  };

  const shouldHideLegacyRoleModule = (moduleId) =>
    ["Rol_usuario", "UsuarioRoles", "UsuarioRol"].includes(toKey(moduleId));

  const renderSubmenu = (children, parentMenuId) => {
    const uniqueChildren = children.filter(
      (item, index, self) => index === self.findIndex((t) => t.id === item.id),
    );
    const visibleChildren = uniqueChildren.filter(
      (item) => !shouldHideLegacyRoleModule(item.id),
    );

    return (
      <Box
        sx={{
          bgcolor: (t) =>
            t.palette.mode === "dark" ? "transparent" : "#e7f6f7",
          borderRadius: 3,
          p: { xs: 2, md: 3 },
        }}
      >
        <Grid container spacing={2.5}>
          {visibleChildren.map(({ id, text, icon }) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={id}>
              <Box
                onClick={() => handleSubMenuClick(id, parentMenuId)}
                sx={{
                  position: "relative",
                  height: 190,
                  borderRadius: 3,
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "transform .2s ease",
                  "&:hover": { transform: "translateY(-2px)" },
                  "&:before": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    borderRadius: 3,
                    border: `2px solid ${tileBorder}`,
                    pointerEvents: "none",
                  },
                }}
              >
                <Box
                  component="img"
                  src={moduleImages[id] || img1}
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />

                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background: `linear-gradient(180deg, ${tileOverlayFrom} 45%, ${tileOverlayTo} 100%)`,
                  }}
                />

                <Box
                  sx={{
                    position: "absolute",
                    left: 12,
                    right: 12,
                    bottom: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      bgcolor: tileIconBg,
                      color: tileIconFg,
                    }}
                  >
                    {icons[icon] || <AppsIcon />}
                  </Box>

                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 800,
                      color: tileTitleColor,
                      textShadow: tileTitleShadow,
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {t(text)}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  };

  // ===== ESTADOS =====
  const [menuItems, setMenuItems] = React.useState([]);
  const [selectedMenu, setSelectedMenu] = React.useState(null);
  const [tipoAplicacion, setTipoAplicacion] = React.useState(() =>
    normalizeTipo(localStorage.getItem("tipoAplicacion") || "web"),
  );
  const [open, setOpen] = React.useState(() =>
    JSON.parse(localStorage.getItem("sidebarOpen") ?? "true"),
  );

  // ===== HANDLERS =====
  const handleMenuClick = (menuId) => {
    const key = toKey(menuId);

    localStorage.setItem("activeMenu", key);
    localStorage.removeItem("activeModule");

    setSelectedMenu(key);
    navigate(`/${key}`);

    const menu = menuItems.find((item) => toKey(item.id) === key);

    if (menu?.children?.length) {
      setCurrentModuleItem(renderSubmenu(menu.children, key));
    } else {
      localStorage.setItem("activeModule", key);
      renderComponent(key);
    }
  };

  const handleSubMenuClick = (subMenuId, parentMenuId) => {
    const key = toKey(subMenuId);

    localStorage.setItem("activeModule", key);
    setSelectedMenu(toKey(parentMenuId));

    navigate(`/${key}`);
    renderComponent(key);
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
    if (!isAuthenticated) return;

    const tipo = normalizeTipo(tipoAplicacion);
    localStorage.setItem("tipoAplicacion", tipo);

    axios
      .get("/v2/menu", { params: { tipoAplicacion: tipo } })
      .then(({ data }) => {
        const adapted = (Array.isArray(data) ? data : []).map((ss) => ({
          id: ss.nombre,
          text: ss.nombre,
          icon: ss.icono,
          children: (ss.modulos ?? []).map((m) => ({
            id: m.id,
            text: m.nombre,
            icon: m.icono,
            url: m.url,
          })),
        }));

        const segIndex = adapted.findIndex((m) => toKey(m.id) === "Seguridad");
        if (segIndex !== -1) {
          const children = adapted[segIndex].children || [];
          const exists = children.some((c) => toKey(c.id) === "Usuario");
          if (!exists) {
            children.push({
              id: "Usuario",
              text: "Usuario",
              icon: "PersonOutline",
              url: "/api/v1/usuario",
            });
            adapted[segIndex] = { ...adapted[segIndex], children };
          }
        }

        // --- MANUALLY INJECT LOCALIZACION GEOGRAFICA AND REMOVE OLD MODULES ---
        adapted.forEach((cat) => {
          if (cat.children) {
            cat.children = cat.children.filter(
              (c) =>
                !["pais", "departamento", "municipio"].includes(
                  toKey(c.id).toLowerCase(),
                ) && !shouldHideLegacyRoleModule(c.id),
            );
          }
        });

        const paramIndex = adapted.findIndex((m) =>
          toKey(m.id).toLowerCase().includes("parametrizaci"),
        );
        if (paramIndex !== -1) {
          const hasLocalizacion = adapted[paramIndex].children.some(
            (c) => toKey(c.id) === "localizacion_geografica",
          );
          if (!hasLocalizacion) {
            adapted[paramIndex].children.push({
              id: "localizacion_geografica",
              text: "localizacionGeografica.menuTitle",
              icon: "Public",
              url: "/api/v1/localizacion_geografica",
            });
          } else {
            adapted[paramIndex].children = adapted[paramIndex].children.map(
              (child) =>
                toKey(child.id) === "localizacion_geografica"
                  ? { ...child, text: "localizacionGeografica.menuTitle" }
                  : child,
            );
          }
        }
        // ----------------------------------------------------------------------

        setMenuItems(adapted);

        const savedModule = localStorage.getItem("activeModule");
        const savedMenu = localStorage.getItem("activeMenu");

        if (savedModule && components[savedModule]) {
          renderComponent(savedModule);
          return;
        }

        const menuToOpen =
          adapted.find((m) => toKey(m.id) === toKey(savedMenu)) || adapted[0];

        if (!menuToOpen) return;

        setSelectedMenu(toKey(menuToOpen.id));

        if (menuToOpen.children?.length) {
          setCurrentModuleItem(
            renderSubmenu(menuToOpen.children, menuToOpen.id),
          );
        } else {
          renderComponent(toKey(menuToOpen.id));
        }
      })
      .catch(console.error);
  }, [isAuthenticated, tipoAplicacion]);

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
