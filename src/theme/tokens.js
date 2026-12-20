/*=============================================================================
 Nombre del archivo : tokens.js
 Descripcion        : Tokens del design system de Figma (color, tipografia, espacios, radios y sombras).
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Se crean los tokens a partir de Figma.        |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/

/**
 * Escalas de color primitivas. Vienen de la pagina "01 - Foundations" de Figma.
 * Los modulos no deben usarlas directamente: usan los tokens semanticos de abajo
 * a traves de theme.palette o theme.tokens.
 */
export const primitives = {
  white: "#ffffff",
  black: "#000000",
  teal: {
    50: "#e7f6f7", 100: "#cdebe7", 200: "#a3d6ce", 300: "#72baae", 400: "#4a9a8d",
    500: "#347f73", 600: "#2b6b60", 700: "#22564e", 800: "#1d4d45", 850: "#1b3d38",
    900: "#173f39", 950: "#0f2327",
  },
  forest: { 800: "#194939", 900: "#114232" },
  sage: {
    25: "#f6fbf9", 50: "#f6f8f7", 100: "#eef2f0", 150: "#ecf3f0", 200: "#dfeae6",
    250: "#cddcde", 300: "#c5d3ce", 400: "#8fa19b", 500: "#61746e", 600: "#4b5b55",
    700: "#36433f", 800: "#222d2a", 900: "#172020", 950: "#0d1514",
  },
  green: { 50: "#ecfdf3", 100: "#d1fadf", 300: "#6ce9a6", 500: "#12b76a", 600: "#039855", 700: "#027a48", 900: "#054f31", 950: "#053321" },
  amber: { 50: "#fffaeb", 100: "#fef0c7", 300: "#fec84b", 500: "#f79009", 600: "#dc6803", 700: "#b54708", 900: "#7a2e0e", 950: "#4e1d09" },
  red: { 50: "#fef3f2", 100: "#fee4e2", 300: "#fda29b", 500: "#f04438", 600: "#d92d20", 700: "#b42318", 900: "#7a271a", 950: "#55160c" },
  blue: { 50: "#eff8ff", 100: "#d1e9ff", 300: "#84caff", 500: "#2e90fa", 600: "#1570ef", 700: "#175cd3", 900: "#194185", 950: "#102a56" },
};

const p = primitives;

/**
 * Tokens semanticos por modo. Los valores del modo oscuro salen de la pantalla
 * "Sedes · Oscuro" (pagina 05 de Figma). Los marcados con "derivado" no aparecen
 * en esa pantalla y se tomaron de la misma escala; hay que confirmarlos en Figma.
 */
export const semantic = {
  light: {
    bgCanvas: p.sage[50],
    bgSurface: p.white,
    bgSurfaceSubtle: p.sage[100],
    bgOverlay: "#0f23278f",
    bgInverse: p.sage[900],
    textPrimary: p.sage[900],
    textSecondary: p.sage[600],
    textMuted: p.sage[500],
    textOnBrand: p.white,
    textInverse: p.sage[50],
    borderSubtle: p.sage[200],
    borderStrong: p.sage[300],
    borderFocus: p.teal[600],
    brandPrimary: p.teal[600],
    brandPrimaryHover: p.teal[700],
    brandAnchor: p.teal[900],
    brandSoft: p.teal[50],
    brandSoftHover: p.teal[100],
    actionPrimary: p.teal[800],
    actionPrimaryHover: p.teal[900],
    actionSoft: p.sage[200],
    actionSoftHover: p.sage[300],
    actionDestructive: p.red[600],
    actionDestructiveHover: p.red[700],
    navAppbar: p.forest[900],
    navMenu: p.teal[50],
    navMenuActive: p.sage[250],
    navMenuIndicator: p.forest[900],
    textOnSidebar: p.teal[50],
    textOnSidebarMuted: p.teal[300],
    tableHeader: p.sage[200],
    tableRow: p.sage[25],
    tableFooter: p.sage[150],
    statusSuccessBg: p.green[50],
    statusSuccessText: p.green[700],
    statusSuccessSolid: p.green[600],
    statusWarningBg: p.amber[50],
    statusWarningText: p.amber[700],
    statusWarningSolid: p.amber[500],
    statusErrorBg: p.red[50],
    statusErrorText: p.red[700],
    statusErrorSolid: p.red[600],
    statusInfoBg: p.blue[50],
    statusInfoText: p.blue[700],
    statusInfoSolid: p.blue[600],
    shadowSoft: "#0f232714",
    shadowStrong: "#0f23272e",
    focusRing: "#2b6b6052",
    controlThumb: p.white,
  },
  dark: {
    bgCanvas: p.sage[950],
    bgSurface: p.sage[900],
    bgSurfaceSubtle: p.sage[800],
    bgOverlay: "#000000a3", // derivado
    bgInverse: p.sage[50], // derivado
    textPrimary: p.sage[50],
    textSecondary: p.sage[300],
    textMuted: p.sage[400],
    textOnBrand: p.teal[950],
    textInverse: p.sage[900], // derivado
    borderSubtle: p.sage[800],
    borderStrong: p.sage[700],
    borderFocus: p.teal[400], // derivado
    brandPrimary: p.teal[400],
    brandPrimaryHover: p.teal[300], // derivado
    brandAnchor: p.teal[200],
    brandSoft: p.teal[900],
    brandSoftHover: p.teal[850], // derivado
    actionPrimary: p.teal[400],
    actionPrimaryHover: p.teal[300], // derivado
    actionSoft: p.sage[800],
    actionSoftHover: p.sage[700], // derivado
    actionDestructive: p.red[500], // derivado
    actionDestructiveHover: p.red[600], // derivado
    navAppbar: p.forest[900],
    navMenu: p.sage[950],
    navMenuActive: p.teal[900],
    navMenuIndicator: p.teal[300],
    textOnSidebar: p.teal[50],
    textOnSidebarMuted: p.teal[300],
    tableHeader: p.sage[800], // derivado
    tableRow: p.sage[900],
    tableFooter: p.sage[800],
    statusSuccessBg: p.green[950],
    statusSuccessText: p.green[300],
    statusSuccessSolid: p.green[500],
    statusWarningBg: p.amber[950], // derivado
    statusWarningText: p.amber[300], // derivado
    statusWarningSolid: p.amber[500], // derivado
    statusErrorBg: p.red[950], // derivado
    statusErrorText: p.red[300],
    statusErrorSolid: p.red[500], // derivado
    statusInfoBg: p.blue[950], // derivado
    statusInfoText: p.blue[300], // derivado
    statusInfoSolid: p.blue[500], // derivado
    shadowSoft: "#00000066",
    shadowStrong: "#000000a3", // derivado
    focusRing: "#4a9a8d7a", // derivado
    controlThumb: p.white,
  },
};

/** Familias tipograficas: Plus Jakarta Sans para titulos e Inter para el resto. */
export const fonts = {
  heading: '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
  body: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
};

/** Estilos de texto de Figma (tamano y alto de linea en px). */
export const typeScale = {
  display: { fontFamily: fonts.heading, fontWeight: 700, fontSize: 36, lineHeight: 44, letterSpacing: -2 },
  h1: { fontFamily: fonts.heading, fontWeight: 700, fontSize: 30, lineHeight: 38, letterSpacing: -1.5 },
  h2: { fontFamily: fonts.heading, fontWeight: 600, fontSize: 24, lineHeight: 32, letterSpacing: -1 },
  h3: { fontFamily: fonts.heading, fontWeight: 600, fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  subtitle: { fontFamily: fonts.heading, fontWeight: 600, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  bodyBase: { fontFamily: fonts.body, fontWeight: 400, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  bodySmall: { fontFamily: fonts.body, fontWeight: 400, fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  label: { fontFamily: fonts.body, fontWeight: 500, fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  caption: { fontFamily: fonts.body, fontWeight: 400, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
  button: { fontFamily: fonts.body, fontWeight: 600, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  tableHeader: { fontFamily: fonts.body, fontWeight: 600, fontSize: 12, lineHeight: 16, letterSpacing: 1 },
  tableCell: { fontFamily: fonts.body, fontWeight: 400, fontSize: 13, lineHeight: 20, letterSpacing: 0 },
  tableNumeric: { fontFamily: fonts.body, fontWeight: 500, fontSize: 13, lineHeight: 20, letterSpacing: 0 },
};

/** Escala de espacios en px (multiplos de 4). */
export const space = { 0: 0, 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32, 48: 48, 64: 64 };

/** Radios en px. */
export const radius = { sm: 6, md: 8, lg: 12, xl: 16, full: 9999 };

/** Sombras de Figma armadas con los colores del modo. */
export const shadows = (mode) => {
  const s = semantic[mode];
  return {
    xs: `0 1px 2px 0 ${s.shadowSoft}`,
    sm: `0 1px 3px 0 ${s.shadowSoft}, 0 1px 2px -1px ${s.shadowSoft}`,
    modal: `0 24px 48px -12px ${s.shadowStrong}, 0 8px 16px -4px ${s.shadowSoft}`,
    focus: `0 0 0 3px ${s.focusRing}`,
  };
};
