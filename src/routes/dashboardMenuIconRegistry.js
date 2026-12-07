/*=============================================================================
 Nombre del archivo : dashboardMenuIconRegistry.js
 Descripcion        : Registro liviano de iconos para el menú superior.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Separa los iconos del menú  |
 |            |         |                      | para reducir la carga base  |
 |            |         |                      | del dashboard.              |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import AppsIcon from "@mui/icons-material/Apps";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SecurityIcon from "@mui/icons-material/Security";
import TuneIcon from "@mui/icons-material/Tune";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import DashboardCustomizeIcon from "@mui/icons-material/DashboardCustomize";
import AccountBoxIcon from "@mui/icons-material/AccountBox";

export const dashboardMenuIconComponents = {
  Apps: AppsIcon,
  Inventory2: Inventory2Icon,
  Description: DescriptionOutlinedIcon,
  Security: SecurityIcon,
  Tune: TuneIcon,
  ViewModule: ViewModuleIcon,
  DashboardCustomize: DashboardCustomizeIcon,
  AccountBoxIcon,
};

export const getDashboardMenuIconComponent = (iconName) =>
  dashboardMenuIconComponents[iconName] || AppsIcon;
