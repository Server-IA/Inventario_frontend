/*=============================================================================
Nombre del archivo : AppDataGrid.jsx
Descripción        : Componente reutilizable para la grilla de datos.
===============================================================================
CONTROL DE CAMBIOS
+------------+---------+----------------------+-----------------------------+
|   Fecha    | Versión |      Autor           | Descripción del cambio      |
+------------+---------+----------------------+-----------------------------+
| 2026-05-06 | 0.4.0   | Cesar Medina         | Creación del archivo.       |
| 2026-09-30 | 0.4.0   | Jeisson Sanchez      | [Issue #320] Corregir fondo en modo oscuro (bodyBg en lugar de blanco hardcodeado) para garantizar contraste legible. |
| 2026-10-06 | 0.4.0   | Jeisson Sanchez      | [Issue #320] Limpieza de ESLint: retirar supresión global y corregir variables/slots sin uso. |
| 2026-10-23 | 0.4.1   | Oscar Julian Andrade | Propagar pageSize y size al cambiar filas por página en paginación server-side (HU-044.4). |
| 2026-12-20 | 0.4.0   | Laura Nossa          | Tabla de Figma: tokens, StatusBadge y columna title. |
| 2026-12-20 | 0.4.0   | Laura Nossa          | Alto de fila automático y colores al cambiar de modo. |
+------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Componente reusable de grilla para módulos de gestión.
 * @module AppDataGrid
 */
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Box, Paper, Stack, Chip, Typography } from "@mui/material";
import { DataGrid, GridToolbarContainer, GridToolbarColumnsButton, GridToolbarDensitySelector, GridToolbarExport } from "@mui/x-data-grid";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import StatusBadge from "./StatusBadge";

/**
 * Carga desde localStorage el modelo de visibilidad de columnas.
 * @param {string} storageKey Clave usada para persistir la preferencia.
 * @returns {Object|undefined} Modelo serializado o `undefined` cuando no existe.
 */
const loadStoredVisibilityModel = (storageKey) => {
  if (!storageKey) return undefined;

  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Grilla reusable basada en MUI DataGrid con soporte para i18n, tipado explícito
 * de columnas y persistencia opcional de visibilidad.
 *
 * El componente permite que cada módulo describa sus columnas usando `type` y
 * `headerKey`, mientras la grilla resuelve formato, alineación y render visual
 * consistente para tipos como `number`, `date`, `boolean`, `status`, `title` y `actions`.
 * La columna `title` muestra un ícono, el nombre y una segunda línea opcional
 * (`icon`, `secondaryField` o `getSecondary`); con `wrapSecondary` esa línea se muestra completa.
 *
 * @param {Object} props Propiedades del componente.
 * @param {Array<Object>} [props.rows=[]] Filas a renderizar.
 * @param {Array<Object>} props.columns Definición declarativa de columnas.
 * @param {function} [props.getRowId] Función para resolver el id de una fila.
 * @param {boolean} [props.loading=false] Indica estado de carga.
 * @param {boolean} [props.autoHeight=true] Ajusta automáticamente la altura a las filas visibles.
 * @param {boolean} [props.highlightOnHover=true] Activa resaltado visual al pasar el cursor.
 * @param {boolean} [props.selectOnClick=true] Permite selección de filas al hacer clic.
 * @param {Object|null} [props.selectedRow=null] Fila seleccionada externamente.
 * @param {function} [props.setSelectedRow] Setter para selección externa.
 * @param {Object} [props.paginationModel] Modelo de paginación server-side.
 * @param {number} [props.paginationModel.page] Página actual.
 * @param {number} [props.paginationModel.pageSize] Tamaño actual de página.
 * @param {number} [props.paginationModel.size] Alias de tamaño usado por algunos módulos.
 * @param {function} [props.setPaginationModel] Setter del modelo server-side.
 * @param {number} [props.rowCount] Total de filas cuando se pagina contra backend.
 * @param {number[]} [props.pageSizeOptions=[5,10,20,50]] Tamaños permitidos por página.
 * @param {boolean} [props.quickFilter=false] Muestra toolbar compacta con herramientas de grid.
 * @param {string} [props.columnVisibilityKey] Clave de localStorage para persistir visibilidad de columnas.
 * @param {Object} [props.columnVisibilityModel] Modelo controlado de visibilidad de columnas.
 * @param {function} [props.onColumnVisibilityModelChange] Callback cuando cambia la visibilidad.
 * @param {Object} [props.localeText] Sobrescritura parcial de textos internos de DataGrid.
 * @param {Object} [props.sx] Estilos extra para el DataGrid.
 * @param {React.ReactNode} [props.leftActions] Acciones renderizadas encima de la grilla, alineadas a la izquierda.
 * @param {React.ReactNode} [props.rightActions] Acciones renderizadas encima de la grilla, alineadas a la derecha.
 * @param {Object} [props.containerSx] Estilos extra para el contenedor `Paper`.
 * @param {function} [props.onEscape] Callback ejecutado al presionar Escape.
 * @param {string} [props.rowsLabel] Nombre de los registros para el rango de la paginación, ya traducido.
 * @param {number} [props.rowHeight=64] Alto de cada fila.
 * @param {boolean} [props.autoRowHeight=false] La fila crece para mostrar el texto completo; 64 px como mínimo.
 * @param {number} [props.columnHeaderHeight=44] Alto del encabezado.
 * @returns {JSX.Element}
 */
export default function AppDataGrid({
  rows = [],
  columns = [],
  getRowId = (row) => row.id,
  loading = false,
  autoHeight = true,
  highlightOnHover = true,
  selectOnClick = true,
  selectedRow = null,
  setSelectedRow,
  paginationModel,
  setPaginationModel,
  rowCount,
  pageSizeOptions = [5, 10, 20, 50],
  quickFilter = false,
  columnVisibilityKey,
  columnVisibilityModel,
  onColumnVisibilityModelChange,
  localeText,
  sx,
  leftActions,
  rightActions,
  containerSx,
  onEscape,
  slots,
  slotProps,
  checkboxSelection = false,
  rowSelectionModel,
  onRowSelectionModelChange,
  disableRowSelectionOnClick,
  hideFooterSelectedRowCount = true,
  rowsLabel,
  rowHeight = 64,
  columnHeaderHeight = 44,
  autoRowHeight = false,
}) {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const tk = theme.tokens;
  const [internalVisibilityModel, setInternalVisibilityModel] = useState(() =>
    loadStoredVisibilityModel(columnVisibilityKey)
  );
  const serverPagination = Boolean(paginationModel && setPaginationModel && typeof rowCount === "number");
  const effectiveColumnVisibilityModel =
    columnVisibilityModel ?? internalVisibilityModel;

  useEffect(() => {
    if (!columnVisibilityKey || columnVisibilityModel) return;
    setInternalVisibilityModel(loadStoredVisibilityModel(columnVisibilityKey));
  }, [columnVisibilityKey, columnVisibilityModel]);

  const gridLocaleText = useMemo(
    () => ({
      toolbarColumns: t("common.grid.toolbar.columns"),
      toolbarFilters: t("common.grid.toolbar.filters"),
      toolbarDensity: t("common.grid.toolbar.density"),
      toolbarExport: t("common.grid.toolbar.export"),
      noRowsLabel: t("common.grid.noRowsLabel"),
      noResultsOverlayLabel: t("common.grid.noResultsOverlayLabel"),
      columnsPanelTextFieldLabel: t("common.grid.columnsPanelTextFieldLabel"),
      columnsPanelTextFieldPlaceholder: t("common.grid.columnsPanelTextFieldPlaceholder"),
      columnsManagementShowHideAllText: t("common.grid.columnsManagementShowHideAllText"),
      columnsManagementReset: t("common.grid.columnsManagementReset"),
      toolbarQuickFilterPlaceholder: t("common.grid.toolbarQuickFilterPlaceholder"),
      MuiTablePagination: {
        labelRowsPerPage: t("common.grid.MuiTablePagination.labelRowsPerPage"),
        labelDisplayedRows: ({ from, to, count }) => {
          const range = t("common.grid.MuiTablePagination.labelDisplayedRows", {
            from,
            to,
            count: count !== -1 ? count : `+${to}`,
          });
          return rowsLabel ? `${range} ${rowsLabel}` : range;
        },
      },
      ...localeText,
    }),
    [localeText, rowsLabel, t, i18n.language]
  );

  const formatNumber = (value, column) => {
    if (value === null || value === undefined || value === "") return "";
    return new Intl.NumberFormat(i18n.language, column?.numberFormatOptions).format(Number(value));
  };

  const formatDate = (value, column) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat(i18n.language, column?.dateFormatOptions ?? (column?.type === "datetime"
      ? { dateStyle: "medium", timeStyle: "short" }
      : { dateStyle: "medium" })).format(date);
  };

  const resolveStatusMeta = (params, column) => {
    const raw =
      params?.value ??
      params?.row?.[column.field] ??
      params?.row?.estadoNombre ??
      params?.row?.estadoId;

    const normalized = String(raw ?? "").trim().toLowerCase();
    const statusMap = column?.statusMap ?? {};
    const mapped = statusMap[raw] ?? statusMap[String(raw)] ?? statusMap[normalized];
    if (mapped) {
      return {
        label: mapped.labelKey ? t(mapped.labelKey, mapped.labelOptions) : mapped.label,
        color: mapped.color ?? "default",
      };
    }
    const isActive =
      raw === 1 ||
      raw === "1" ||
      normalized === "activo" ||
      normalized === "active" ||
      normalized === "activa";

    return {
      label: isActive ? t("common.labels.active") : t("common.labels.inactive"),
      color: isActive ? "success" : "neutral",
    };
  };

  const toBadgeTone = (color) =>
    ["success", "warning", "error", "info"].includes(color) ? color : "neutral";

  const renderTitleCell = (params, column) => {
    const icon = typeof column.icon === "function" ? column.icon(params.row) : column.icon;
    const secondary =
      typeof column.getSecondary === "function"
        ? column.getSecondary(params.row)
        : column.secondaryField
          ? params.row?.[column.secondaryField]
          : null;

    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0, width: "100%" }}>
        {icon && (
          <Box
            sx={{
              width: 32,
              height: 32,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: `${tk.radius.md}px`,
              bgcolor: tk.brandSoft,
              color: tk.brandPrimary,
              "& svg": { fontSize: 18 },
            }}
          >
            {icon}
          </Box>
        )}
        <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
          <Typography noWrap sx={{ fontSize: 13, fontWeight: 500, lineHeight: "18px", color: tk.textPrimary }}>
            {params.value}
          </Typography>
          {secondary ? (
            <Typography noWrap={!column.wrapSecondary} sx={{ fontSize: 12, lineHeight: "16px", color: tk.textSecondary }}>
              {secondary}
            </Typography>
          ) : null}
        </Box>
      </Box>
    );
  };

  const resolveBooleanMeta = (params, column) => {
    const raw = params?.value ?? params?.row?.[column.field];
    const normalized = String(raw ?? "").trim().toLowerCase();
    const value = typeof raw === "boolean"
      ? raw
      : raw === 1 ||
        raw === "1" ||
        normalized === "true" ||
        normalized === "si" ||
        normalized === "sí" ||
        normalized === "yes";

    return {
      label: value ? t("common.labels.yes") : t("common.labels.no"),
      color: value ? "success" : "default",
    };
  };

  const columnsMemo = useMemo(
    () =>
      (Array.isArray(columns) ? columns : []).map((column) => {
        const columnType = column?.statusChip ? "status" : column?.type ?? "text";
        const baseColumn = {
          ...column,
          type: columnType === "custom" ? undefined : column.type,
          headerName: column.headerKey ? t(column.headerKey, column.headerOptions) : column.headerName,
        };

        if (columnType === "status") {
          return {
            ...baseColumn,
            headerClassName: [column.headerClassName, "col-estado"].filter(Boolean).join(" "),
            cellClassName: [column.cellClassName, "col-estado"].filter(Boolean).join(" "),
            sortable: column.sortable ?? true,
            align: column.align ?? "left",
            headerAlign: column.headerAlign ?? "left",
            renderCell: column.renderCell ?? ((params) => {
              const meta = resolveStatusMeta(params, column);
              return (
                <Box sx={{ display: "flex", justifyContent: "flex-start", width: "100%" }}>
                  <StatusBadge label={meta.label} tone={toBadgeTone(meta.color)} />
                </Box>
              );
            }),
          };
        }

        if (columnType === "title") {
          return {
            ...baseColumn,
            type: undefined,
            renderCell: column.renderCell ?? ((params) => renderTitleCell(params, column)),
          };
        }

        if (columnType === "boolean") {
          return {
            ...baseColumn,
            align: column.align ?? "center",
            headerAlign: column.headerAlign ?? "center",
            renderCell: column.renderCell ?? ((params) => {
              const meta = resolveBooleanMeta(params, column);
              return <Chip label={meta.label} color={meta.color} size="small" variant="outlined" />;
            }),
          };
        }

        if (columnType === "number") {
          return {
            ...baseColumn,
            align: column.align ?? "right",
            headerAlign: column.headerAlign ?? "right",
            valueFormatter: column.valueFormatter ?? ((params) => formatNumber(params?.value, column)),
          };
        }

        if (columnType === "date" || columnType === "datetime") {
          return {
            ...baseColumn,
            valueFormatter: column.valueFormatter ?? ((params) => formatDate(params?.value, column)),
          };
        }

        if (columnType === "actions") {
          return {
            ...baseColumn,
            sortable: column.sortable ?? false,
            filterable: column.filterable ?? false,
            disableColumnMenu: column.disableColumnMenu ?? true,
            align: column.align ?? "center",
            headerAlign: column.headerAlign ?? "center",
            renderCell:
              column.renderCell ??
              ((params) => (
                <Stack direction="row" spacing={1} alignItems="center">
                  {typeof column.getActions === "function" ? column.getActions(params) : null}
                </Stack>
              )),
          };
        }

        return baseColumn;
      }),
    [columns, i18n.language, t, tk]
  );

  const Toolbar = quickFilter
    ? function Toolbar() {
        return (
          <GridToolbarContainer>
            <GridToolbarColumnsButton />
            <GridToolbarDensitySelector />
            <GridToolbarExport />
          </GridToolbarContainer>
        );
      }
    : undefined;

  const mergedSx = {
    bgcolor: tk.bgSurface,
    borderRadius: `${tk.radius.lg}px`,
    overflow: "hidden",
    "--DataGrid-containerBackground": tk.bgSurfaceSubtle,
    "& .MuiDataGrid-columnHeaders": {
      bgcolor: tk.bgSurfaceSubtle,
    },
    "& .MuiDataGrid-columnHeader": {
      px: 2,
    },
    "& .MuiDataGrid-columnHeaderTitleContainer": {
      px: 0,
      justifyContent: "flex-start",
    },
    "& .MuiDataGrid-cell": {
      px: 2,
      display: "flex",
      alignItems: "center",
      ...(autoRowHeight ? { py: 1.5, minHeight: `${rowHeight}px` } : {}),
    },
    "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
      outline: "none",
    },
    "& .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-row.Mui-selected:hover": {
      bgcolor: tk.tableRow,
      outline: `1.5px solid ${tk.brandPrimary}`,
      outlineOffset: "-1.5px",
    },
    ...(highlightOnHover
      ? {}
      : { "& .MuiDataGrid-row:hover": { bgcolor: "transparent" } }),
    "& .MuiDataGrid-footerContainer": {
      minHeight: 52,
      px: 2,
      borderTop: "none",
      bgcolor: tk.tableFooter,
    },
    "& .MuiTablePagination-root": {
      flex: 1,
    },
    "& .MuiTablePagination-toolbar": {
      minHeight: 52,
      px: "0 !important",
      gap: 1,
    },
    "& .MuiTablePagination-spacer": {
      display: "none",
    },
    "& .MuiTablePagination-displayedRows": {
      order: -1,
      mr: "auto",
      fontSize: 13,
      color: tk.textSecondary,
    },
    "& .MuiTablePagination-selectLabel": {
      fontSize: 13,
      color: tk.textSecondary,
    },
    "& .MuiTablePagination-input": {
      ml: 0,
      mr: 2,
      height: 32,
      fontSize: 13,
      color: tk.textPrimary,
      bgcolor: tk.bgSurface,
      border: `1px solid ${tk.borderStrong}`,
      borderRadius: `${tk.radius.md}px`,
    },
    "& .MuiTablePagination-actions": {
      ml: 0,
    },
    "& .MuiTablePagination-actions .MuiIconButton-root": {
      width: 32,
      height: 32,
      borderRadius: `${tk.radius.md}px`,
      color: tk.textSecondary,
    },
    ...sx,
  };


  const handleVisibilityChange = (model) => {
    if (!columnVisibilityModel) {
      setInternalVisibilityModel(model);
    }
    onColumnVisibilityModelChange?.(model);
    if (columnVisibilityKey) {
      try {
        localStorage.setItem(columnVisibilityKey, JSON.stringify(model));
      } catch {
        // ignore localStorage errors (quota/private mode)
      }
    }
  };

  const resolvedSlots = slots ?? (quickFilter ? { toolbar: Toolbar } : undefined);
  const resolvedDisableRowSelectionOnClick =
    typeof disableRowSelectionOnClick === "boolean"
      ? disableRowSelectionOnClick
      : !selectOnClick;
  const internalRowSelectionModel =
    rowSelectionModel ??
    (selectOnClick && (selectedRow && getRowId ? [getRowId(selectedRow)] : selectedRow?.id ? [selectedRow.id] : []));

  return (
    <Paper elevation={0} sx={{ p: 0, width: "100%", maxWidth: "100%", overflowX: "auto", border: "none", boxShadow: "none", bgcolor: "transparent", ...containerSx }}>
      {(leftActions || rightActions) && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Box sx={{ display: "flex", gap: 1 }}>{leftActions}</Box>
          <Box sx={{ display: "flex", gap: 2 }}>{rightActions}</Box>
        </Stack>
      )}
      <DataGrid
        onCellKeyDown={(params, e) => {
          if (e?.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            setSelectedRow?.(null);
            onEscape?.();
            try {
              const active = document.activeElement;
              if (active && typeof active.blur === "function") active.blur();
            } catch {
              // ignore focus handling errors
            }
          }
        }}
        rows={Array.isArray(rows) ? rows : []}
        columns={columnsMemo}
        getRowId={getRowId}
        loading={loading}
        autoHeight={autoHeight}
        rowHeight={rowHeight}
        getRowHeight={autoRowHeight ? () => "auto" : undefined}
        columnHeaderHeight={columnHeaderHeight}
        pageSizeOptions={pageSizeOptions}
        hideFooterSelectedRowCount={hideFooterSelectedRowCount}
        checkboxSelection={checkboxSelection}
        paginationMode={serverPagination ? "server" : "client"}
        {...(serverPagination
          ? {
              paginationModel: {
                page: paginationModel.page ?? 0,
                pageSize: paginationModel.pageSize ?? paginationModel.size ?? pageSizeOptions[0] ?? 10,
              },
              onPaginationModelChange: (model) => {
                const pageSize =
                  model.pageSize ?? model.size ?? pageSizeOptions[0] ?? 10;
                setPaginationModel?.({
                  page: model.page ?? 0,
                  pageSize,
                  size: pageSize,
                });
              },
              rowCount,
            }
          : {
              initialState: {
                pagination: { paginationModel: { page: 0, pageSize: pageSizeOptions[0] ?? 5 } },
              },
            })}
        onRowClick={selectOnClick ? (params) => setSelectedRow?.(params.row) : undefined}
        rowSelectionModel={internalRowSelectionModel}
        onRowSelectionModelChange={(selection) => {
          onRowSelectionModelChange?.(selection);
          if (!selectOnClick || onRowSelectionModelChange) return;
          const id = Array.isArray(selection) && selection.length ? selection[0] : null;
          if (id == null) {
            setSelectedRow?.(null);
            return;
          }
          const row = (Array.isArray(rows) ? rows : []).find((r) => (getRowId ? getRowId(r) === id : r?.id === id)) || null;
          setSelectedRow?.(row);
        }}
        disableRowSelectionOnClick={resolvedDisableRowSelectionOnClick}
        slots={resolvedSlots}
        slotProps={slotProps}
        columnVisibilityModel={effectiveColumnVisibilityModel}
        onColumnVisibilityModelChange={handleVisibilityChange}
        localeText={gridLocaleText}
        autosizeOnMount={false}
        sx={mergedSx}
      />
    </Paper>
  );
}

AppDataGrid.propTypes = {
  rows: PropTypes.array,
  columns: PropTypes.array.isRequired,
  getRowId: PropTypes.func,
  loading: PropTypes.bool,
  autoHeight: PropTypes.bool,
  highlightOnHover: PropTypes.bool,
  selectOnClick: PropTypes.bool,
  selectedRow: PropTypes.object,
  setSelectedRow: PropTypes.func,
  paginationModel: PropTypes.shape({
    page: PropTypes.number,
    pageSize: PropTypes.number,
    size: PropTypes.number,
  }),
  setPaginationModel: PropTypes.func,
  rowCount: PropTypes.number,
  pageSizeOptions: PropTypes.array,
  quickFilter: PropTypes.bool,
  columnVisibilityKey: PropTypes.string,
  columnVisibilityModel: PropTypes.object,
  onColumnVisibilityModelChange: PropTypes.func,
  localeText: PropTypes.object,
  sx: PropTypes.object,
  leftActions: PropTypes.node,
  rightActions: PropTypes.node,
  containerSx: PropTypes.object,
  onEscape: PropTypes.func,
  slots: PropTypes.object,
  slotProps: PropTypes.object,
  checkboxSelection: PropTypes.bool,
  rowSelectionModel: PropTypes.array,
  onRowSelectionModelChange: PropTypes.func,
  disableRowSelectionOnClick: PropTypes.bool,
  hideFooterSelectedRowCount: PropTypes.bool,
  rowsLabel: PropTypes.string,
  rowHeight: PropTypes.number,
  autoRowHeight: PropTypes.bool,
  columnHeaderHeight: PropTypes.number,
};
