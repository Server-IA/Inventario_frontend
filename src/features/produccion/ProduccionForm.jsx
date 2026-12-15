/*=============================================================================
 Nombre del archivo : ProduccionForm.jsx
 Descripcion        : Formulario modal para registrar producciones en HU-047.2.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Reemplaza el formulario     |
 |            |         |                      | legado por el flujo de      |
 |            |         |                      | registro con productos,     |
 |            |         |                      | cascadas y validaciones.    |
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Rediseña el modal con cards |
 |            |         |                      | blancas, fondo verde suave  |
 |            |         |                      | y grilla alineada al        |
 |            |         |                      | sistema visual del proyecto.|
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fade,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import { useTranslation } from "react-i18next";
import axios from "@/lib/http.js";
import AppDataGrid from "@/components/common/AppDataGrid.jsx";
import SearchableSelect from "@/components/common/SearchableSelect.jsx";
import {
  buildProduccionPayload,
  createEmptyProduccionForm,
  createEmptyProductoDraft,
  extractBackendFieldErrors,
  filterChildCatalog,
  getCatalogLabel,
  getProduccionDetailPayload,
  getProduccionDetailProducts,
  getProductoPresentacionLabel,
  getProductoPresentacionProductoId,
  isActiveCatalogItem,
  mapCatalogOptions,
  normalizeProduccionDetailForm,
  normalizeProduccionProducts,
  isValidOptionalQuantity,
  hasInvalidProduccionProducts,
  validateProduccionForm,
  validateProduccionProductDraft,
} from "./produccionForm.utils.js";
import { unwrapCollection } from "./produccionList.utils.js";

const getDialogUi = (theme) => {
  const isDark = theme.palette.mode === "dark";
  const darkGreen = isDark ? "#E7F6F7" : "#173f39";
  const green = isDark ? "#2b6b60" : "#1d4d45";
  const paperBg = isDark ? "#0f1b1a" : theme.palette.common.white;
  const modalBg = isDark ? "#1a2a28" : "#dfeae6";
  const cardBg = isDark ? "#152422" : theme.palette.common.white;
  const fieldBg = isDark ? "#10211f" : cardBg;
  const subtleBorder = alpha(isDark ? darkGreen : green, isDark ? 0.14 : 0.14);
  const sectionShadow = isDark
    ? "0 14px 30px rgba(0,0,0,0.34), 0 4px 12px rgba(0,0,0,0.22)"
    : `0 10px 24px ${alpha(darkGreen, 0.08)}`;
  const focusRing = `0 0 0 3px ${alpha(green, isDark ? 0.24 : 0.12)}`;
  const bodyText = isDark ? alpha(darkGreen, 0.9) : darkGreen;
  const mutedText = isDark ? alpha(darkGreen, 0.72) : alpha(darkGreen, 0.76);
  const buttonTransition = theme.transitions.create(
    ["transform", "background-color", "border-color", "box-shadow"],
    { duration: theme.transitions.duration.shorter },
  );

  return {
    darkGreen,
    green,
    paperSx: {
      width: { xs: "100%", sm: "calc(100% - 24px)", lg: "min(1040px, calc(100% - 56px))" },
      maxWidth: "1040px",
      borderRadius: { xs: 0, sm: 3 },
      overflow: "hidden",
      backgroundColor: paperBg,
      border: isDark ? `1px solid ${alpha(darkGreen, 0.08)}` : "none",
      boxShadow: isDark
        ? "0 20px 44px rgba(0,0,0,0.56)"
        : `0 14px 36px ${alpha(darkGreen, 0.12)}`,
    },
    titleSx: {
      px: { xs: 1.75, sm: 3 },
      py: { xs: 1.75, sm: 2.15 },
      backgroundColor: paperBg,
      borderTop: `3px solid ${green}`,
      borderBottom: `1px solid ${subtleBorder}`,
      color: darkGreen,
    },
    contentSx: {
      px: { xs: 1.25, sm: 3 },
      py: { xs: 1.5, sm: 3 },
      backgroundColor: modalBg,
    },
    actionsSx: {
      px: { xs: 1.25, sm: 3 },
      py: { xs: 1.25, sm: 2 },
      backgroundColor: paperBg,
      borderTop: `1px solid ${subtleBorder}`,
      justifyContent: "space-between",
      alignItems: { xs: "stretch", sm: "center" },
      flexDirection: { xs: "column", sm: "row" },
      gap: 1.25,
      flexWrap: { xs: "nowrap", sm: "wrap" },
    },
    sectionCardSx: {
      borderRadius: 3,
      border: `1px solid ${subtleBorder}`,
      backgroundColor: cardBg,
      boxShadow: sectionShadow,
      minHeight: { xs: "auto", md: 560 },
    },
    centeredCardSx: {
      width: "100%",
      maxWidth: { xs: "100%", sm: 720, md: 820 },
      mx: "auto",
    },
    sectionContentSx: {
      px: { xs: 1.2, sm: 2.35 },
      py: { xs: 1.5, sm: 2.7 },
    },
    sectionHeaderSx: {
      color: bodyText,
      fontWeight: 700,
      letterSpacing: 0.2,
    },
    sectionHelpSx: {
      color: mutedText,
      fontWeight: 500,
    },
    fieldSx: {
      "& .MuiInputLabel-root": {
        color: mutedText,
        fontWeight: 600,
        fontSize: "0.88rem",
      },
      "& .MuiInputBase-root": {
        color: bodyText,
      },
      "& .MuiInputBase-input": {
        py: 1.15,
        fontSize: "0.98rem",
      },
      "& .MuiInputBase-inputMultiline": {
        fontSize: "0.98rem",
      },
      "& .MuiSvgIcon-root": {
        color: alpha(bodyText, 0.8),
      },
      "& .MuiInputLabel-root.Mui-focused": {
        color: bodyText,
      },
      "& .MuiInputLabel-root.Mui-disabled": {
        color: alpha(bodyText, 0.45),
      },
      "& .MuiOutlinedInput-root": {
        borderRadius: 2,
        backgroundColor: fieldBg,
        transition: theme.transitions.create(["box-shadow", "border-color"], {
          duration: theme.transitions.duration.shorter,
        }),
        "& fieldset": {
          borderColor: subtleBorder,
        },
        "&:hover fieldset": {
          borderColor: alpha(green, 0.34),
        },
        "&.Mui-focused": {
          boxShadow: focusRing,
        },
        "&.Mui-focused fieldset": {
          borderColor: green,
        },
        "&.Mui-disabled": {
          backgroundColor: isDark ? alpha(fieldBg, 0.78) : alpha(cardBg, 0.6),
        },
      },
      "& .MuiFormHelperText-root": {
        mx: 0.5,
        color: alpha(bodyText, 0.72),
      },
    },
    primaryButtonSx: {
      px: 2.5,
      minWidth: { xs: 132, sm: 148 },
      minHeight: 42,
      width: { xs: "100%", sm: "auto" },
      textTransform: "none",
      fontWeight: 700,
      borderRadius: 2,
      backgroundColor: green,
      boxShadow: `0 12px 24px ${alpha(green, isDark ? 0.28 : 0.18)}`,
      transition: buttonTransition,
      "&:hover": {
        backgroundColor: darkGreen,
        boxShadow: `0 14px 28px ${alpha(green, isDark ? 0.32 : 0.24)}`,
        transform: "translateY(-1px)",
      },
      "&:active": {
        transform: "translateY(1px) scale(0.99)",
      },
    },
    secondaryButtonSx: {
      px: 2.5,
      width: { xs: "100%", sm: "auto" },
      textTransform: "none",
      fontWeight: 700,
      borderRadius: 2,
      color: bodyText,
      backgroundColor: isDark ? cardBg : "transparent",
      border: `1px solid ${alpha(bodyText, isDark ? 0.18 : 0.18)}`,
      transition: buttonTransition,
      "&:hover": {
        borderColor: alpha(bodyText, isDark ? 0.28 : 0.26),
        backgroundColor: isDark ? alpha(darkGreen, 0.06) : alpha(darkGreen, 0.06),
        transform: "translateY(-1px)",
      },
      "&:active": {
        transform: "translateY(1px) scale(0.99)",
      },
    },
    addButtonSx: {
      minHeight: 42,
      minWidth: { xs: 132, sm: 148 },
      width: { xs: "100%", sm: "auto" },
      whiteSpace: "nowrap",
    },
    stepContentSx: {
      width: "100%",
      minHeight: 0,
    },
    centeredStepSx: {
      width: "100%",
      mx: "auto",
      display: "flex",
      alignItems: { xs: "stretch", sm: "center" },
      justifyContent: "center",
      minHeight: { xs: "auto", sm: 460, md: 580 },
    },
    stepNavigationSx: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 0,
      flex: { xs: "0 0 auto", sm: 1 },
      width: { xs: "100%", sm: "auto" },
      minWidth: { xs: "auto", sm: 136 },
      order: { xs: 2, sm: 0 },
    },
    stepConnectorSx: {
      width: 56,
      height: 3,
      borderRadius: 999,
      backgroundColor: alpha(bodyText, isDark ? 0.18 : 0.12),
      transition: theme.transitions.create(["background-color", "opacity"], {
        duration: theme.transitions.duration.shorter,
      }),
    },
    stepCircleSx: (active) => ({
      minWidth: 38,
      width: 38,
      height: 38,
      borderRadius: "50%",
      p: 0,
      textTransform: "none",
      fontWeight: 800,
      fontSize: "0.82rem",
      lineHeight: 1,
      color: active ? theme.palette.common.white : bodyText,
      backgroundColor: active ? green : (isDark ? cardBg : theme.palette.common.white),
      border: `1px solid ${active ? green : alpha(bodyText, isDark ? 0.18 : 0.18)}`,
      boxShadow: active
        ? `0 10px 20px ${alpha(green, 0.22)}`
        : isDark
          ? "0 8px 18px rgba(0,0,0,0.28)"
          : `0 6px 14px ${alpha(darkGreen, 0.08)}`,
      transition: theme.transitions.create(
        ["transform", "background-color", "border-color", "box-shadow", "color"],
        { duration: theme.transitions.duration.shorter },
      ),
      "&:hover": {
        backgroundColor: active ? darkGreen : (isDark ? alpha(darkGreen, 0.08) : alpha(darkGreen, 0.06)),
        borderColor: active ? darkGreen : alpha(bodyText, isDark ? 0.28 : 0.28),
        transform: "translateY(-1px) scale(1.03)",
      },
      "&:active": {
        transform: "translateY(1px) scale(0.98)",
      },
      "& .MuiTouchRipple-root": {
        borderRadius: "50%",
      },
    }),
  };
};

const fetchProductoPresentaciones = async () => {
  try {
    const pageSize = 500;
    const firstResponse = await axios.get("/v1/producto_presentacion", {
      params: { page: 0, size: pageSize },
    });

    const firstPayload = firstResponse?.data ?? {};
    const firstRows = unwrapCollection(firstPayload);
    const totalPages = Number(
      firstPayload?.page?.totalPages ??
        firstPayload?.totalPages ??
        firstPayload?.header?.totalPages ??
        1,
    );

    if (!Number.isFinite(totalPages) || totalPages <= 1) {
      return firstRows;
    }

    const remainingRequests = Array.from({ length: totalPages - 1 }, (_, index) =>
      axios.get("/v1/producto_presentacion", {
        params: { page: index + 1, size: pageSize },
      }),
    );

    const remainingResults = await Promise.allSettled(remainingRequests);
    const mergedRows = [...firstRows];

    remainingResults.forEach((result) => {
      if (result.status === "fulfilled") {
        mergedRows.push(...unwrapCollection(result.value?.data));
      }
    });

    return mergedRows;
  } catch {
    const fallbackResponse = await axios.get("/v1/items/producto_presentacion/0");
    return unwrapCollection(fallbackResponse?.data);
  }
};

export default function ProduccionForm({
  open = false,
  onClose = () => {},
  formMode = "create",
  selectedRow = null,
  onSaved = () => {},
  setMessage = () => {},
  initialLookups = {},
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down("sm"));
  const dialogUi = useMemo(() => getDialogUi(theme), [theme]);
  const [formData, setFormData] = useState(createEmptyProduccionForm);
  const [productoDraft, setProductoDraft] = useState(createEmptyProductoDraft);
  const [errors, setErrors] = useState({});
  const [productoDraftErrors, setProductoDraftErrors] = useState({});
  const [loadingCatalogs, setLoadingCatalogs] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [catalogs, setCatalogs] = useState({
    tiposProduccion: unwrapCollection(initialLookups?.tiposProduccion),
    espacios: unwrapCollection(initialLookups?.espacios),
    productos: [],
    presentaciones: [],
    secciones: [],
    subsecciones: [],
  });

  const validationMessages = useMemo(
    () => ({
      required: t("produccion.form.validations.required", "Campo obligatorio."),
      invalidQuantity: t(
        "produccion.form.validations.invalidQuantity",
        "La cantidad debe ser numérica y mayor a cero.",
      ),
      duplicate: t(
        "produccion.form.validations.duplicate",
        "La presentación ya fue agregada al listado.",
      ),
      inactivePresentation: t(
        "produccion.form.validations.inactivePresentation",
        "La presentación seleccionada no está activa.",
      ),
      invalidDateRange: t(
        "produccion.form.validations.invalidDateRange",
        "La fecha y hora de fin no puede ser anterior a la fecha y hora de inicio.",
      ),
    }),
    [t],
  );

  const resolveErrorMessage = (value) => validationMessages[value] ?? value ?? "";
  const isGeneralStep = currentStep === 0;
  const generalStepFields = ["nombre", "tipoProduccionId", "espacioId", "fechaFinal"];

  const getGeneralStepErrors = () =>
    Object.fromEntries(
      Object.entries(validateProduccionForm(formData)).filter(([field]) =>
        generalStepFields.includes(field),
      ),
    );

  const validateGeneralStep = () => {
    const nextErrors = getGeneralStepErrors();

    setErrors((previous) => ({
      ...previous,
      ...Object.fromEntries(generalStepFields.map((field) => [field, nextErrors[field] ?? ""])),
    }));

    return Object.keys(nextErrors).length === 0;
  };

  const handleStepChange = (targetStep) => {
    if (targetStep === currentStep) return;

    if (targetStep > currentStep && !validateGeneralStep()) {
      return;
    }

    setCurrentStep(targetStep);
  };

  useEffect(() => {
    if (!open) return;

    const baseForm = normalizeProduccionDetailForm(selectedRow ?? {});

    setFormData(baseForm);
    setProductoDraft(createEmptyProductoDraft());
    setErrors({});
    setProductoDraftErrors({});
    setCurrentStep(0);

    let cancelled = false;

    const loadBaseCatalogs = async () => {
      setLoadingCatalogs(true);

      const requests = await Promise.allSettled([
        initialLookups?.tiposProduccion?.length
          ? Promise.resolve({ data: initialLookups.tiposProduccion })
          : axios.get("/v1/items/tipo_produccion/0"),
        initialLookups?.espacios?.length
          ? Promise.resolve({ data: initialLookups.espacios })
          : axios.get("/v1/espacio", { params: { page: 0, size: 2000 } }),
        axios.get("/v1/items/producto/0"),
        fetchProductoPresentaciones().then((rows) => ({ data: rows })),
        formMode === "edit" && selectedRow?.id
          ? axios.get(`/v1/produccion/${selectedRow.id}`)
          : Promise.resolve({ data: selectedRow ?? {} }),
      ]);

      if (cancelled) return;

      const productosCatalog =
        requests[2].status === "fulfilled" ? unwrapCollection(requests[2].value?.data) : [];
      const presentacionesCatalog =
        requests[3].status === "fulfilled" ? unwrapCollection(requests[3].value?.data) : [];
      const detailPayload =
        requests[4].status === "fulfilled" ? requests[4].value?.data : selectedRow ?? {};

      if (requests[4].status === "rejected" && formMode === "edit" && selectedRow?.id) {
        setMessage({
          open: true,
          severity: "warning",
          text: t(
            "produccion.form.messages.loadDetailError",
            "No fue posible cargar completamente el detalle de la producción. Puede revisar y completar la información antes de guardar.",
          ),
        });
      }

      setCatalogs((previous) => ({
        ...previous,
        tiposProduccion:
          requests[0].status === "fulfilled"
            ? unwrapCollection(requests[0].value?.data)
            : [],
        espacios:
          requests[1].status === "fulfilled"
            ? unwrapCollection(requests[1].value?.data)
            : [],
        productos:
          productosCatalog,
        presentaciones:
          presentacionesCatalog,
        secciones: [],
        subsecciones: [],
      }));

      const nextDetailForm = normalizeProduccionDetailForm(detailPayload, {
        productos: productosCatalog,
        presentaciones: presentacionesCatalog,
      });

      setFormData((previous) => ({
        ...previous,
        ...nextDetailForm,
        productos:
          nextDetailForm.productos.length > 0
            ? nextDetailForm.productos
            : normalizeProduccionProducts(
                getProduccionDetailProducts(getProduccionDetailPayload(detailPayload)),
                { productos: productosCatalog, presentaciones: presentacionesCatalog },
              ),
      }));

      setLoadingCatalogs(false);
    };

    loadBaseCatalogs().catch(() => {
      if (!cancelled) {
        setLoadingCatalogs(false);
        setCatalogs((previous) => ({
          ...previous,
          tiposProduccion: [],
          espacios: [],
          productos: [],
          presentaciones: [],
          secciones: [],
          subsecciones: [],
        }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [initialLookups?.espacios, initialLookups?.tiposProduccion, open, selectedRow]);

  useEffect(() => {
    if (!open || !formData.espacioId) {
      setCatalogs((previous) => ({ ...previous, secciones: [], subsecciones: [] }));
      return;
    }

    let cancelled = false;

    const loadSecciones = async () => {
      const response = await axios.get("/v1/seccion", {
        params: {
          espacioId: Number(formData.espacioId),
          page: 0,
          size: 2000,
        },
      });

      if (cancelled) return;

      setCatalogs((previous) => ({
        ...previous,
        secciones: unwrapCollection(response?.data),
      }));
    };

    loadSecciones().catch(() => {
      if (!cancelled) {
        setCatalogs((previous) => ({ ...previous, secciones: [] }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [formData.espacioId, open]);

  useEffect(() => {
    if (!open || !formData.seccionId) {
      setCatalogs((previous) => ({ ...previous, subsecciones: [] }));
      return;
    }

    let cancelled = false;

    const loadSubsecciones = async () => {
      const response = await axios.get("/v1/subseccion", {
        params: {
          seccionId: Number(formData.seccionId),
          page: 0,
          size: 2000,
        },
      });

      if (cancelled) return;

      setCatalogs((previous) => ({
        ...previous,
        subsecciones: unwrapCollection(response?.data),
      }));
    };

    loadSubsecciones().catch(() => {
      if (!cancelled) {
        setCatalogs((previous) => ({ ...previous, subsecciones: [] }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [formData.seccionId, open]);

  const tipoProduccionOptions = useMemo(
    () => mapCatalogOptions(catalogs.tiposProduccion, "Tipo"),
    [catalogs.tiposProduccion],
  );

  const espacioOptions = useMemo(
    () => mapCatalogOptions(catalogs.espacios, "Espacio"),
    [catalogs.espacios],
  );

  const seccionOptions = useMemo(
    () =>
      mapCatalogOptions(
        filterChildCatalog(
          catalogs.secciones,
          (item) => item?.espacioId ?? item?.espacio?.id,
          formData.espacioId,
        ),
        "Sección",
      ),
    [catalogs.secciones, formData.espacioId],
  );

  const subseccionOptions = useMemo(
    () =>
      mapCatalogOptions(
        filterChildCatalog(
          catalogs.subsecciones,
          (item) => item?.seccionId ?? item?.seccion?.id,
          formData.seccionId,
        ),
        "Subsección",
      ),
    [catalogs.subsecciones, formData.seccionId],
  );

  const productoOptions = useMemo(
    () => mapCatalogOptions(catalogs.productos, "Producto"),
    [catalogs.productos],
  );

  const presentacionOptions = useMemo(
    () =>
      filterChildCatalog(
        catalogs.presentaciones,
        getProductoPresentacionProductoId,
        productoDraft.productoId,
      )
        .filter((item) => item?.id != null)
        .filter(isActiveCatalogItem)
        .map((item) => ({
          value: String(item.id),
          label:
            getProductoPresentacionLabel(item) ||
            getCatalogLabel(item, t("produccion.form.sections.products", "Presentación")),
          raw: item,
        }))
        .sort((left, right) =>
          String(left.label).localeCompare(String(right.label), "es", {
            sensitivity: "base",
          }),
        ),
    [catalogs.presentaciones, productoDraft.productoId, t],
  );

  const productNameById = useMemo(
    () =>
      Object.fromEntries(
        productoOptions.map((item) => [String(item.value), item.label]),
      ),
    [productoOptions],
  );

  const presentacionNameById = useMemo(
    () =>
      Object.fromEntries(
        presentacionOptions.map((item) => [String(item.value), item.label]),
      ),
    [presentacionOptions],
  );

  const handleFieldChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => {
      const next = { ...previous, [name]: value };

      if (name === "espacioId") {
        next.seccionId = "";
        next.subseccionId = "";
      }

      if (name === "seccionId") {
        next.subseccionId = "";
      }

      return next;
    });

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "espacioId" ? { seccionId: "", subseccionId: "" } : {}),
      ...(name === "seccionId" ? { subseccionId: "" } : {}),
    }));
  };

  const handleProductoDraftChange = (event) => {
    const { name, value } = event.target;

    setProductoDraft((previous) => {
      const next = { ...previous, [name]: value };
      if (name === "productoId") {
        next.productoPresentacionId = "";
      }
      return next;
    });

    setProductoDraftErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "productoId" ? { productoPresentacionId: "" } : {}),
    }));
  };

  const handleAddProducto = () => {
    const nextErrors = validateProduccionProductDraft(
      productoDraft,
      formData.productos,
      filterChildCatalog(
        catalogs.presentaciones,
        getProductoPresentacionProductoId,
        productoDraft.productoId,
      ),
    );

    if (Object.keys(nextErrors).length > 0) {
      setProductoDraftErrors(nextErrors);
      return;
    }

    const productoId = String(productoDraft.productoId);
    const productoPresentacionId = String(productoDraft.productoPresentacionId);

    setFormData((previous) => ({
      ...previous,
      productos: [
        ...previous.productos,
        {
          productoId,
          productoNombre: productNameById[productoId] ?? productoId,
          productoPresentacionId,
          productoPresentacionNombre:
            presentacionNameById[productoPresentacionId] ?? productoPresentacionId,
          cantidad: productoDraft.cantidad,
        },
      ],
    }));

    setErrors((previous) => ({ ...previous, productos: "" }));
    setProductoDraft(createEmptyProductoDraft());
    setProductoDraftErrors({});
  };

  const handleRemoveProducto = (indexToRemove) => {
    setFormData((previous) => ({
      ...previous,
      productos: previous.productos.filter((_, index) => index !== indexToRemove),
    }));
  };

  const handleProductoCantidadChange = (indexToUpdate, value) => {
    setFormData((previous) => ({
      ...previous,
      productos: previous.productos.map((item, index) =>
        index === indexToUpdate ? { ...item, cantidad: value } : item,
      ),
    }));

    if (isValidOptionalQuantity(value)) {
      setErrors((previous) => ({ ...previous, productos: "" }));
    }
  };

  const productRows = useMemo(
    () =>
      (formData.productos || []).map((item, index) => ({
        ...item,
        index,
        rowId: `${item.productoId}-${item.productoPresentacionId}-${index}`,
      })),
    [formData.productos],
  );

  const invalidProductRows = useMemo(
    () =>
      new Set(
        productRows
          .filter((item) => !isValidOptionalQuantity(item?.cantidad))
          .map((item) => item.rowId),
      ),
    [productRows],
  );

  const productColumns = useMemo(
    () => [
      {
        field: "productoNombre",
        headerName: t("produccion.form.table.producto", "Producto"),
        flex: 1.1,
        minWidth: 180,
      },
      {
        field: "productoPresentacionNombre",
        headerName: t("produccion.form.table.presentacion", "Presentación"),
        flex: 1.2,
        minWidth: 220,
      },
      {
        field: "cantidad",
        headerName: t("produccion.form.table.cantidad", "Cantidad"),
        minWidth: 130,
        align: "right",
        headerAlign: "right",
        renderCell: (params) => (
          <TextField
            size="small"
            value={params?.row?.cantidad ?? ""}
            onChange={(event) =>
              handleProductoCantidadChange(params?.row?.index ?? 0, event.target.value)
            }
            error={invalidProductRows.has(params?.row?.rowId)}
            placeholder="-"
            inputProps={{ inputMode: "decimal" }}
            sx={{
              minWidth: 110,
              "& .MuiInputBase-root": {
                fontSize: "0.875rem",
              },
            }}
          />
        ),
      },
      {
        field: "actions",
        type: "actions",
        headerName: t("produccion.form.table.actions", "Acciones"),
        width: 110,
        renderCell: (params) => (
          <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
            <IconButton
              aria-label={t("produccion.form.actions.removeProduct", "Eliminar producto")}
              color="error"
              onClick={() => handleRemoveProducto(params?.row?.index ?? 0)}
            >
              <DeleteOutlineIcon />
            </IconButton>
          </Box>
        ),
      },
    ],
    [handleProductoCantidadChange, handleRemoveProducto, invalidProductRows, t],
  );

  const handleSubmit = async () => {
    const nextErrors = validateProduccionForm(formData);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (Object.keys(getGeneralStepErrors()).length > 0) {
        setCurrentStep(0);
      } else if (nextErrors.productos) {
        setCurrentStep(1);
      }
      return;
    }

    setSaving(true);

    try {
      const payload = buildProduccionPayload(formData);
      const response =
        formMode === "edit" && selectedRow?.id
          ? await axios.put(`/v1/produccion/${selectedRow.id}`, payload)
          : await axios.post("/v1/produccion", payload);

      setMessage({
        open: true,
        severity: "success",
        text:
          response?.data?.message ??
          t(
            formMode === "edit"
              ? "produccion.form.messages.updated"
              : "produccion.form.messages.created",
            formMode === "edit"
              ? "Producción actualizada correctamente."
              : "Producción creada correctamente.",
          ),
      });

      onSaved(response?.data);
      onClose();
    } catch (error) {
      const backendPayload = error?.response?.data;
      const backendFieldErrors = extractBackendFieldErrors(backendPayload);
      const backendMessage =
        backendPayload?.message ??
        backendPayload?.detail ??
        backendPayload?.mensaje ??
        backendPayload?.error ??
        t(
          formMode === "edit"
            ? "produccion.form.messages.updateError"
            : "produccion.form.messages.saveError",
          formMode === "edit"
            ? "No fue posible actualizar la producción."
            : "No fue posible registrar la producción.",
        );

      if (Object.keys(backendFieldErrors).length > 0) {
        setErrors((previous) => ({ ...previous, ...backendFieldErrors }));
      }

      setMessage({
        open: true,
        severity: "error",
        text: backendMessage,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullScreen={fullScreenDialog}
      fullWidth
      maxWidth="lg"
      scroll="paper"
      PaperProps={{ sx: dialogUi.paperSx }}
    >
      <DialogTitle sx={dialogUi.titleSx}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: dialogUi.darkGreen }}>
          {t(
            formMode === "edit"
              ? "produccion.form.editTitle"
              : "produccion.form.createTitle",
            formMode === "edit" ? "Editar Producción" : "Nueva Producción",
          )}
        </Typography>
      </DialogTitle>

      <DialogContent sx={dialogUi.contentSx}>
        <Stack spacing={2.5} sx={dialogUi.stepContentSx}>
          <Fade in key={currentStep} timeout={240}>
            <Box sx={dialogUi.centeredStepSx}>
              {isGeneralStep ? (
                <Card
                  elevation={0}
                  sx={{
                    ...dialogUi.sectionCardSx,
                    ...dialogUi.centeredCardSx,
                  }}
                >
                  <CardContent sx={dialogUi.sectionContentSx}>
                    <Stack spacing={2.25}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="h6" sx={dialogUi.sectionHeaderSx}>
                          {t("produccion.form.sections.general", "Información general")}
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                          gap: 2,
                        }}
                      >
                        <TextField
                          size="small"
                          label={t("produccion.form.fields.nombre", "Nombre")}
                          name="nombre"
                          value={formData.nombre}
                          onChange={handleFieldChange}
                          required
                          error={Boolean(errors.nombre)}
                          helperText={resolveErrorMessage(errors.nombre)}
                          fullWidth
                          sx={dialogUi.fieldSx}
                        />

                        <SearchableSelect
                          size="small"
                          label={t("produccion.form.fields.tipoProduccion", "Tipo de producción")}
                          name="tipoProduccionId"
                          value={formData.tipoProduccionId}
                          onChange={handleFieldChange}
                          options={tipoProduccionOptions}
                          required
                          disabled={loadingCatalogs}
                          error={Boolean(errors.tipoProduccionId)}
                          helperText={resolveErrorMessage(errors.tipoProduccionId)}
                          placeholder={t("produccion.filters.searchPlaceholder", "Buscar...")}
                          emptyOptionLabel=""
                          sx={dialogUi.fieldSx}
                          InputLabelProps={{ sx: dialogUi.fieldSx["& .MuiInputLabel-root"] }}
                        />

                        <TextField
                          size="small"
                          label={t("produccion.form.fields.fechaInicio", "Fecha y hora de inicio")}
                          name="fechaInicio"
                          type="datetime-local"
                          value={formData.fechaInicio}
                          onChange={handleFieldChange}
                          error={Boolean(errors.fechaInicio)}
                          helperText={resolveErrorMessage(errors.fechaInicio)}
                          fullWidth
                          InputLabelProps={{ shrink: true }}
                          sx={dialogUi.fieldSx}
                        />

                        <TextField
                          size="small"
                          label={t("produccion.form.fields.fechaFinal", "Fecha y hora de fin")}
                          name="fechaFinal"
                          type="datetime-local"
                          value={formData.fechaFinal}
                          onChange={handleFieldChange}
                          error={Boolean(errors.fechaFinal)}
                          helperText={resolveErrorMessage(errors.fechaFinal)}
                          fullWidth
                          InputLabelProps={{ shrink: true }}
                          sx={dialogUi.fieldSx}
                        />

                        <Box sx={{ gridColumn: "1 / -1" }}>
                          <TextField
                            size="small"
                            label={t("produccion.form.fields.descripcion", "Descripción")}
                            name="descripcion"
                            value={formData.descripcion}
                            onChange={handleFieldChange}
                            fullWidth
                            multiline
                            minRows={3}
                            sx={dialogUi.fieldSx}
                          />
                        </Box>

                        <SearchableSelect
                          size="small"
                          label={t("produccion.form.fields.espacio", "Espacio")}
                          name="espacioId"
                          value={formData.espacioId}
                          onChange={handleFieldChange}
                          options={espacioOptions}
                          required
                          disabled={loadingCatalogs}
                          error={Boolean(errors.espacioId)}
                          helperText={resolveErrorMessage(errors.espacioId)}
                          placeholder={t("produccion.filters.searchPlaceholder", "Buscar...")}
                          emptyOptionLabel=""
                          sx={dialogUi.fieldSx}
                          InputLabelProps={{ sx: dialogUi.fieldSx["& .MuiInputLabel-root"] }}
                        />

                        <SearchableSelect
                          size="small"
                          label={t("produccion.form.fields.seccion", "Sección")}
                          name="seccionId"
                          value={formData.seccionId}
                          onChange={handleFieldChange}
                          options={seccionOptions}
                          disabled={!formData.espacioId}
                          error={Boolean(errors.seccionId)}
                          helperText={resolveErrorMessage(errors.seccionId)}
                          placeholder={t("produccion.filters.searchPlaceholder", "Buscar...")}
                          emptyOptionLabel=""
                          sx={dialogUi.fieldSx}
                          InputLabelProps={{ sx: dialogUi.fieldSx["& .MuiInputLabel-root"] }}
                        />

                        <Box sx={{ gridColumn: { xs: "1 / -1", md: "1 / span 1" } }}>
                          <SearchableSelect
                            size="small"
                            label={t("produccion.form.fields.subseccion", "Subsección")}
                            name="subseccionId"
                            value={formData.subseccionId}
                            onChange={handleFieldChange}
                            options={subseccionOptions}
                            disabled={!formData.seccionId}
                            error={Boolean(errors.subseccionId)}
                            helperText={resolveErrorMessage(errors.subseccionId)}
                            placeholder={t("produccion.filters.searchPlaceholder", "Buscar...")}
                            emptyOptionLabel=""
                            sx={dialogUi.fieldSx}
                            InputLabelProps={{ sx: dialogUi.fieldSx["& .MuiInputLabel-root"] }}
                          />
                        </Box>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              ) : (
                <Card
                  elevation={0}
                  sx={{
                    ...dialogUi.sectionCardSx,
                    ...dialogUi.centeredCardSx,
                  }}
                >
                  <CardContent sx={dialogUi.sectionContentSx}>
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="h6" sx={dialogUi.sectionHeaderSx}>
                          {t("produccion.form.sections.products", "Productos")}
                        </Typography>
                        <Typography variant="body2" sx={dialogUi.sectionHelpSx}>
                          {t(
                            "produccion.form.sections.productsHelp",
                            "Seleccione el producto, su presentación y una cantidad opcional para agregarlo al listado.",
                          )}
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                          gap: 2,
                          alignItems: "start",
                        }}
                      >
                        <SearchableSelect
                          size="small"
                          label={t("produccion.form.fields.producto", "Producto")}
                          name="productoId"
                          value={productoDraft.productoId}
                          onChange={handleProductoDraftChange}
                          options={productoOptions}
                          disabled={loadingCatalogs}
                          error={Boolean(productoDraftErrors.productoId)}
                          helperText={resolveErrorMessage(productoDraftErrors.productoId)}
                          placeholder={t("produccion.filters.searchPlaceholder", "Buscar...")}
                          emptyOptionLabel=""
                          sx={dialogUi.fieldSx}
                          InputLabelProps={{ sx: dialogUi.fieldSx["& .MuiInputLabel-root"] }}
                        />

                        <SearchableSelect
                          size="small"
                          label={t("produccion.form.fields.presentacion", "Presentación")}
                          name="productoPresentacionId"
                          value={productoDraft.productoPresentacionId}
                          onChange={handleProductoDraftChange}
                          options={presentacionOptions}
                          disabled={!productoDraft.productoId}
                          error={Boolean(productoDraftErrors.productoPresentacionId)}
                          helperText={resolveErrorMessage(productoDraftErrors.productoPresentacionId)}
                          placeholder={t("produccion.filters.searchPlaceholder", "Buscar...")}
                          emptyOptionLabel=""
                          sx={dialogUi.fieldSx}
                          InputLabelProps={{ sx: dialogUi.fieldSx["& .MuiInputLabel-root"] }}
                        />

                        <TextField
                          size="small"
                          label={t("produccion.form.fields.cantidad", "Cantidad")}
                          name="cantidad"
                          value={productoDraft.cantidad}
                          onChange={handleProductoDraftChange}
                          error={Boolean(productoDraftErrors.cantidad)}
                          helperText={resolveErrorMessage(productoDraftErrors.cantidad)}
                          fullWidth
                          sx={dialogUi.fieldSx}
                        />
                      </Box>

                      <Box sx={{ display: "flex", justifyContent: { xs: "stretch", sm: "flex-end" } }}>
                        <Button
                          variant="contained"
                          startIcon={<AddIcon />}
                          onClick={handleAddProducto}
                          sx={{ ...dialogUi.primaryButtonSx, ...dialogUi.addButtonSx }}
                        >
                          {t("produccion.form.actions.addProduct", "Agregar")}
                        </Button>
                      </Box>

                      {errors.productos && (
                        <Alert severity="warning">
                          {resolveErrorMessage(errors.productos)}
                        </Alert>
                      )}

                      <Box sx={{ width: "100%", overflowX: "auto" }}>
                        <Box sx={{ minWidth: { xs: 640, sm: "100%" } }}>
                          <AppDataGrid
                            rows={productRows}
                            columns={productColumns}
                            getRowId={(row) => row.rowId}
                            autoHeight
                            selectOnClick={false}
                            pageSizeOptions={[5, 10]}
                            localeText={{
                              noRowsLabel: t(
                                "produccion.form.messages.emptyProducts",
                                "Aún no hay productos agregados a la producción.",
                              ),
                            }}
                            containerSx={{
                              borderRadius: 4,
                              boxShadow: "none",
                              border: `1px solid ${alpha(dialogUi.green, 0.12)}`,
                            }}
                          />
                        </Box>
                      </Box>
                      {errors.productos && hasInvalidProduccionProducts(formData.productos) && (
                        <Typography variant="caption" color="error" sx={{ mt: -0.5 }}>
                          {resolveErrorMessage(errors.productos)}
                        </Typography>
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Box>
          </Fade>
        </Stack>
      </DialogContent>

      <DialogActions sx={dialogUi.actionsSx}>
        <Button
          onClick={onClose}
          disabled={saving}
          variant="outlined"
          sx={{ ...dialogUi.secondaryButtonSx, order: { xs: 1, sm: 0 } }}
        >
          {t("common.actions.cancel", "Cancelar")}
        </Button>
        <Box sx={dialogUi.stepNavigationSx}>
          <Button
            onClick={() => handleStepChange(0)}
            disabled={saving}
            sx={dialogUi.stepCircleSx(currentStep === 0)}
            aria-label={t("produccion.form.steps.general", "Paso 1")}
          >
            1
          </Button>
          <Box
            aria-hidden="true"
            sx={{
              ...dialogUi.stepConnectorSx,
              background:
                currentStep === 1
                  ? `linear-gradient(90deg, ${dialogUi.darkGreen} 0%, ${dialogUi.green} 100%)`
                  : dialogUi.stepConnectorSx.backgroundColor,
            }}
          />
          <Button
            onClick={() => handleStepChange(1)}
            disabled={saving}
            sx={dialogUi.stepCircleSx(currentStep === 1)}
            aria-label={t("produccion.form.steps.products", "Paso 2")}
          >
            2
          </Button>
        </Box>
        {isGeneralStep ? (
          <Button
            variant="contained"
            onClick={() => handleStepChange(1)}
            disabled={saving}
            sx={dialogUi.primaryButtonSx}
          >
            {t("common.actions.next", "Siguiente")}
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : null}
            sx={dialogUi.primaryButtonSx}
          >
            {t("common.actions.save", "Guardar")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

ProduccionForm.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  formMode: PropTypes.oneOf(["create", "edit"]),
  selectedRow: PropTypes.object,
  onSaved: PropTypes.func,
  setMessage: PropTypes.func,
  initialLookups: PropTypes.shape({
    tiposProduccion: PropTypes.array,
    espacios: PropTypes.array,
  }),
};
