/*=============================================================================
Nombre del archivo : GridActionBar.jsx
Descripcion        : Reestructuracion de paises
===============================================================================
CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Version |      Autor           | Descripcion del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-05-06 | 0.4.0   | Cesar Medina         | Creacion del archivo.       |
+------------+---------+----------------------+-----------------------------+
| 2026-12-10 | 0.5.0   | Cesar Medina         | Se reutiliza en el listado  |
|            |         |                      | paginado del modulo         |
|            |         |                      | Produccion.                 |
| 2026-06-03 | 0.4.0   | Jeisson Sanchez      |  Reestructuracion de paises.       |
| 2026-05-06 | 0.4.0   | Cesar Medina         | Creación del archivo.       |
| 2026-05-22 | 0.4.0   | Cesar Medina         | Se ajusta Tooltip en botones|
|            |         |                      | deshabilitados.             |
| 2026-08-25 | 0.4.0   | Jeisson Sanchez      | Agregar prop showDelete     |
| 2026-12-20 | 0.4.0   | Laura Nossa          | Barra de acciones de Figma. |
| 2026-12-20 | 0.4.0   | Laura Nossa          | Buscador y filtro de estado.|
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Componente reusable de barra de acciones para grillas CRUD.
 * @module GridActionBar
 */
import React from "react";
import PropTypes from "prop-types";
import { Box, Button, InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { useTranslation } from "react-i18next";

/**
 * Barra de acciones reusable para módulos CRUD.
 *
 * @param {Object} props Propiedades del componente.
 * @param {function} [props.onAdd] Acción de creación.
 * @param {function} [props.onUpdate] Acción de edición de la fila seleccionada.
 * @param {function} [props.onDelete] Acción de eliminación (solo módulos anteriores al rediseño).
 * @param {function} [props.onToggleState] Acción de Inactivar o Activar la fila seleccionada.
 * @param {boolean} [props.canAdd=true] Habilita Agregar.
 * @param {boolean} [props.canUpdate=false] Habilita Editar.
 * @param {boolean} [props.canDelete=false] Habilita Eliminar.
 * @param {boolean} [props.canToggleState=false] Habilita Inactivar o Activar.
 * @param {"inactivate"|"activate"} [props.toggleStateMode="inactivate"] Texto del botón de estado según la fila.
 * @param {string} [props.searchValue] Texto del buscador; el buscador se muestra cuando hay `onSearchChange`.
 * @param {function} [props.onSearchChange] Recibe el texto nuevo del buscador.
 * @param {string} [props.searchPlaceholder] Texto de ayuda del buscador, ya traducido.
 * @param {"all"|"active"|"inactive"} [props.statusFilter="all"] Opción activa del filtro rápido de estado.
 * @param {function} [props.onStatusFilterChange] Recibe la opción elegida; el filtro se muestra cuando existe.
 * @param {function} [props.onFilters] Abre el modal de filtros.
 * @param {function} [props.onClearFilters] Limpia los filtros activos.
 * @param {boolean} [props.hasActiveFilters=false] Muestra Limpiar cuando hay filtros aplicados.
 * @param {function} [props.onColumns] Abre el selector de columnas.
 * @param {React.ReactNode} [props.extraActions] Accesos extra antes de Agregar (botones outlined).
 * @param {React.ReactNode} [props.rightActions] Acciones adicionales junto a Filtros.
 * @param {Object} [props.labels] Sobrescritura puntual de etiquetas.
 * @param {boolean} [props.showAdd=true] Muestra Agregar.
 * @param {boolean} [props.showUpdate=true] Muestra Editar.
 * @param {boolean} [props.showDelete=true] Muestra Eliminar cuando hay `onDelete`.
 * @returns {JSX.Element}
 */
export default function GridActionBar({
  onAdd,
  onUpdate,
  onDelete,
  onToggleState,
  canAdd = true,
  canUpdate = false,
  canDelete = false,
  canToggleState = false,
  toggleStateMode = "inactivate",
  searchValue = "",
  onSearchChange,
  searchPlaceholder,
  statusFilter = "all",
  onStatusFilterChange,
  onFilters,
  onClearFilters,
  hasActiveFilters = false,
  onColumns,
  extraActions,
  rightActions,
  labels,
  showAdd = true,
  showUpdate = true,
  showDelete = true,
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const tk = theme.tokens;
  const resolvedLabels = {
    add: labels?.add ?? t("common.actions.add"),
    update: labels?.update ?? t("common.actions.edit"),
    delete: labels?.delete ?? t("common.actions.delete"),
    inactivate: labels?.inactivate ?? t("common.actions.inactivate"),
    activate: labels?.activate ?? t("common.actions.activate"),
    filters: labels?.filters ?? t("common.actions.filters"),
    clear: labels?.clear ?? t("common.actions.clear"),
    columns: labels?.columns ?? t("common.actions.columns"),
  };
  const isActivate = toggleStateMode === "activate";

  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      flexWrap="wrap"
      useFlexGap
      sx={{ mb: 2, width: "100%", rowGap: 1 }}
    >
      {onSearchChange && (
        <TextField
          size="small"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder ?? t("common.actions.search")}
          inputProps={{ "aria-label": searchPlaceholder ?? t("common.actions.search") }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 20, color: tk.textMuted }} />
              </InputAdornment>
            ),
          }}
          sx={{ width: { xs: "100%", sm: 280 }, "& .MuiInputBase-input": { fontSize: 14 } }}
        />
      )}
      {onStatusFilterChange && (
        <ToggleButtonGroup
          exclusive
          value={statusFilter}
          onChange={(event, value) => {
            if (value) onStatusFilterChange(value);
          }}
          aria-label={t("common.statusFilter.label")}
          sx={{
            p: 0.5,
            gap: 0.5,
            bgcolor: tk.bgSurfaceSubtle,
            borderRadius: `${tk.radius.lg}px`,
            "& .MuiToggleButtonGroup-grouped": {
              height: 28,
              px: 1.5,
              border: 0,
              borderRadius: `${tk.radius.md}px !important`,
              textTransform: "none",
              fontSize: 13,
              fontWeight: 500,
              lineHeight: "18px",
              color: tk.textSecondary,
            },
            "& .MuiToggleButtonGroup-grouped.Mui-selected, & .MuiToggleButtonGroup-grouped.Mui-selected:hover": {
              bgcolor: tk.bgSurface,
              color: tk.textPrimary,
              boxShadow: tk.shadows.xs,
            },
          }}
        >
          <ToggleButton value="all">{t("common.statusFilter.all")}</ToggleButton>
          <ToggleButton value="active">{t("common.statusFilter.active")}</ToggleButton>
          <ToggleButton value="inactive">{t("common.statusFilter.inactive")}</ToggleButton>
        </ToggleButtonGroup>
      )}
      {onFilters && (
        <Button variant="soft" onClick={onFilters} startIcon={<FilterAltOutlinedIcon />}>
          {resolvedLabels.filters}
        </Button>
      )}
      {hasActiveFilters && onClearFilters && (
        <Button variant="text" onClick={onClearFilters}>
          {resolvedLabels.clear}
        </Button>
      )}
      {onColumns && (
        <Button variant="text" onClick={onColumns} startIcon={<ViewColumnOutlinedIcon />}>
          {resolvedLabels.columns}
        </Button>
      )}
      {rightActions}

      <Box sx={{ flex: 1 }} />

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ rowGap: 1 }}>
        {extraActions && (
          <Box sx={{ display: "flex", gap: 1, "& .MuiButton-root": { minHeight: 40 } }}>{extraActions}</Box>
        )}
        {showAdd && (
          <Button variant="contained" onClick={onAdd} disabled={!canAdd} startIcon={<AddIcon />}>
            {resolvedLabels.add}
          </Button>
        )}
        {showUpdate && (
          <Button variant="outlined" onClick={onUpdate} disabled={!canUpdate} startIcon={<EditOutlinedIcon />}>
            {resolvedLabels.update}
          </Button>
        )}
        {onToggleState && (
          <Button
            variant="outlined"
            onClick={onToggleState}
            disabled={!canToggleState}
            startIcon={isActivate ? <CheckCircleOutlineIcon /> : <BlockOutlinedIcon />}
          >
            {isActivate ? resolvedLabels.activate : resolvedLabels.inactivate}
          </Button>
        )}
        {showDelete && onDelete && (
          <Button
            variant="outlined"
            color="error"
            onClick={onDelete}
            disabled={!canDelete}
            startIcon={<DeleteOutlineIcon />}
          >
            {resolvedLabels.delete}
          </Button>
        )}
      </Stack>
    </Stack>
  );
}

GridActionBar.propTypes = {
  onAdd: PropTypes.func,
  onUpdate: PropTypes.func,
  onDelete: PropTypes.func,
  onToggleState: PropTypes.func,
  canAdd: PropTypes.bool,
  canUpdate: PropTypes.bool,
  canDelete: PropTypes.bool,
  canToggleState: PropTypes.bool,
  toggleStateMode: PropTypes.oneOf(["inactivate", "activate"]),
  searchValue: PropTypes.string,
  onSearchChange: PropTypes.func,
  searchPlaceholder: PropTypes.string,
  statusFilter: PropTypes.oneOf(["all", "active", "inactive"]),
  onStatusFilterChange: PropTypes.func,
  onFilters: PropTypes.func,
  onClearFilters: PropTypes.func,
  hasActiveFilters: PropTypes.bool,
  onColumns: PropTypes.func,
  extraActions: PropTypes.node,
  rightActions: PropTypes.node,
  labels: PropTypes.shape({
    add: PropTypes.string,
    update: PropTypes.string,
    delete: PropTypes.string,
    inactivate: PropTypes.string,
    activate: PropTypes.string,
    filters: PropTypes.string,
    clear: PropTypes.string,
    columns: PropTypes.string,
  }),
  showAdd: PropTypes.bool,
  showUpdate: PropTypes.bool,
  showDelete: PropTypes.bool,
};
