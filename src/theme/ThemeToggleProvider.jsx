/*=============================================================================
 Nombre del archivo : ThemeToggleProvider.jsx
 Descripcion        : Proveedor del tema global y control del modo claro/oscuro.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se reubica el proveedor de tema en src/theme. |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Se arma el tema con los tokens de Figma.      |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Modales con cabecera y pie de Figma.          |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { fonts, radius, semantic, shadows, space, typeScale } from "./tokens.js";

const ThemeToggleContext = createContext();

export const useThemeToggle = () => useContext(ThemeToggleContext);

/** Convierte un estilo de texto de Figma (px y % de espaciado) al formato de MUI. */
const toVariant = ({ fontFamily, fontWeight, fontSize, lineHeight, letterSpacing }) => ({
  fontFamily,
  fontWeight,
  fontSize: `${fontSize / 16}rem`,
  lineHeight: `${lineHeight / fontSize}`,
  letterSpacing: `${letterSpacing / 100}em`,
});

/**
 * Construye el tema de MUI para un modo a partir de los tokens.
 * Expone los tokens semanticos en theme.tokens para los componentes compartidos.
 * @param {"light"|"dark"} mode Modo de color.
 * @returns {import("@mui/material/styles").Theme} Tema de MUI.
 */
export const buildTheme = (mode) => {
  const t = semantic[mode];
  const sh = shadows(mode);

  return createTheme({
    palette: {
      mode,
      primary: { main: t.brandPrimary, dark: t.brandPrimaryHover, light: t.brandSoft, contrastText: t.textOnBrand },
      secondary: { main: t.textSecondary, contrastText: t.bgSurface },
      error: { main: t.statusErrorSolid, light: t.statusErrorBg, dark: t.statusErrorText, contrastText: "#ffffff" },
      warning: { main: t.statusWarningSolid, light: t.statusWarningBg, dark: t.statusWarningText, contrastText: "#ffffff" },
      success: { main: t.statusSuccessSolid, light: t.statusSuccessBg, dark: t.statusSuccessText, contrastText: "#ffffff" },
      info: { main: t.statusInfoSolid, light: t.statusInfoBg, dark: t.statusInfoText, contrastText: "#ffffff" },
      background: { default: t.bgCanvas, paper: t.bgSurface },
      text: { primary: t.textPrimary, secondary: t.textSecondary, disabled: t.textMuted },
      divider: t.borderSubtle,
    },
    shape: { borderRadius: radius.md },
    typography: {
      fontFamily: fonts.body,
      fontSize: 14,
      h1: toVariant(typeScale.h1),
      h2: toVariant(typeScale.h2),
      h3: toVariant(typeScale.h3),
      h4: toVariant(typeScale.h3),
      h5: toVariant(typeScale.subtitle),
      h6: toVariant(typeScale.subtitle),
      subtitle1: toVariant(typeScale.subtitle),
      subtitle2: toVariant(typeScale.label),
      body1: toVariant(typeScale.bodyBase),
      body2: toVariant(typeScale.bodySmall),
      caption: toVariant(typeScale.caption),
      button: { ...toVariant(typeScale.button), textTransform: "none" },
      overline: { ...toVariant(typeScale.tableHeader), textTransform: "uppercase" },
    },
    tokens: { ...t, radius, space, shadows: sh },
    components: {
      MuiModal: {
        defaultProps: { disableScrollLock: true },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: "none" } },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { backgroundColor: t.navAppbar, color: "#ffffff" },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: radius.md,
            "&.Mui-focusVisible": { boxShadow: sh.focus },
          },
          sizeSmall: { minHeight: 32, padding: `${space[4]}px ${space[12]}px` },
          sizeMedium: { minHeight: 40, padding: `${space[8]}px ${space[16]}px` },
          sizeLarge: { minHeight: 48, padding: `${space[12]}px ${space[20]}px` },
          containedPrimary: {
            backgroundColor: t.actionPrimary,
            color: t.textOnBrand,
            "&:hover": { backgroundColor: t.actionPrimaryHover },
          },
          containedError: {
            backgroundColor: t.actionDestructive,
            "&:hover": { backgroundColor: t.actionDestructiveHover },
          },
          outlined: ({ ownerState }) =>
            ownerState.color === "inherit"
              ? {}
              : {
                  borderColor: t.borderStrong,
                  color: t.textPrimary,
                  backgroundColor: t.bgSurface,
                  boxShadow: sh.xs,
                  "&:hover": { borderColor: t.borderStrong, backgroundColor: t.bgSurfaceSubtle },
                },
          text: ({ ownerState }) =>
            ownerState.color === "inherit"
              ? {}
              : {
                  color: t.brandPrimary,
                  "&:hover": { backgroundColor: t.bgSurfaceSubtle },
                },
        },
        variants: [
          {
            props: { variant: "soft" },
            style: {
              backgroundColor: t.actionSoft,
              color: t.brandAnchor,
              "&:hover": { backgroundColor: t.actionSoftHover },
            },
          },
        ],
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: radius.md,
            "&.Mui-focusVisible": { boxShadow: sh.focus },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.md,
            backgroundColor: t.bgSurface,
            "& .MuiOutlinedInput-notchedOutline": { borderColor: t.borderStrong },
            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: t.textMuted },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: t.borderFocus, borderWidth: 1 },
            "&.Mui-focused": { boxShadow: sh.focus },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: radius.xl,
            boxShadow: sh.modal,
            backgroundColor: t.bgSurface,
            backgroundImage: "none",
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            ...toVariant(typeScale.h3),
            color: t.textPrimary,
            padding: "24px 24px 16px",
            borderBottom: `1px solid ${t.borderSubtle}`,
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: "16px 24px 24px",
            ".MuiDialogTitle-root + &": { paddingTop: 16 },
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            gap: 12,
            padding: "16px 24px",
            backgroundColor: t.bgSurfaceSubtle,
            borderTop: `1px solid ${t.borderSubtle}`,
            "& > :not(:first-of-type)": { marginLeft: 0 },
          },
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: { "&:not(.MuiBackdrop-invisible)": { backgroundColor: t.bgOverlay } },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            ...toVariant(typeScale.caption),
            backgroundColor: t.bgInverse,
            color: t.textInverse,
            borderRadius: radius.sm,
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { borderRadius: radius.full } },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: radius.md },
          standardSuccess: { backgroundColor: t.statusSuccessBg, color: t.statusSuccessText },
          standardWarning: { backgroundColor: t.statusWarningBg, color: t.statusWarningText },
          standardError: { backgroundColor: t.statusErrorBg, color: t.statusErrorText },
          standardInfo: { backgroundColor: t.statusInfoBg, color: t.statusInfoText },
        },
      },
      MuiDataGrid: {
        styleOverrides: {
          root: {
            border: `1px solid ${t.borderSubtle}`,
            borderRadius: radius.lg,
            backgroundColor: t.bgSurface,
            "--DataGrid-containerBackground": t.tableHeader,
            "& .MuiDataGrid-row:hover": { backgroundColor: t.bgSurfaceSubtle },
            "& .MuiDataGrid-row.Mui-selected": { backgroundColor: t.brandSoft },
            "& .MuiDataGrid-row.Mui-selected:hover": { backgroundColor: t.brandSoftHover },
            "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": { outline: "none" },
          },
          columnHeaders: { backgroundColor: t.tableHeader, borderBottom: `1px solid ${t.borderSubtle}` },
          columnHeaderTitle: { ...toVariant(typeScale.tableHeader), color: t.textSecondary },
          cell: { ...toVariant(typeScale.tableCell), borderBottom: `1px solid ${t.borderSubtle}` },
          columnSeparator: { display: "none" },
          footerContainer: { backgroundColor: t.tableFooter, borderTop: `1px solid ${t.borderSubtle}` },
        },
      },
    },
  });
};

export const ThemeToggleProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem("darkMode");
    return stored ? JSON.parse(stored) : false;
  });

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  const toggleTheme = () => setDarkMode((value) => !value);

  const theme = useMemo(() => buildTheme(darkMode ? "dark" : "light"), [darkMode]);

  return (
    <ThemeToggleContext.Provider value={{ toggleTheme, darkMode }}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeToggleContext.Provider>
  );
};

ThemeToggleProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
