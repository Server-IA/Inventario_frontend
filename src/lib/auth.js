/*=============================================================================
 Nombre del archivo : auth.js
 Descripcion        : Utilidades de sesión para validación y limpieza local.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Crea utilidades compartidas |
 |            |         |                      | para la sesión local.       |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Retira llaves transicionales|
 |            |         |                      | del dashboard imperativo.   |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-29 | 0.4.0   | Laura Nossa          | Guarda la sesión en un solo |
 |            |         |                      | lugar y resuelve el paso del|
 |            |         |                      | onboarding desde el token.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Sesión local: token, contexto de empresa y paso del onboarding.
 * @module auth
 */

const SESSION_KEYS = [
  "token",
  "accessToken",
  "refreshToken",
  "token_expiration",
  "tver",
  "empresaId",
  "rolId",
  "empresaNombre",
  "rolesByCompany",
  "nombrePersona",
  "onboardingStep",
];

const DEFAULT_TOKEN_LIFETIME_MS = 3 * 60 * 60 * 1000;

export const ONBOARDING_STEP_PATHS = {
  PERSONA: "/onboarding/persona",
  EMPRESA: "/onboarding/empresa",
};

const ONBOARDING_STEP_BY_STATE = {
  2: "PERSONA",
  3: "EMPRESA",
};

/**
 * Lee el contenido de un JWT sin validar la firma; la valida el backend.
 * @param {string} [jwt=""] Token recibido del backend.
 * @returns {Object} Claims del token, o un objeto vacío si no se puede leer.
 */
export const decodeJwt = (jwt = "") => {
  try {
    const [, raw] = String(jwt).split(".");
    if (!raw) return {};
    const b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4 === 2 ? "==" : b64.length % 4 === 3 ? "=" : "";
    const payload = JSON.parse(atob(b64 + pad));
    const toNumber = (value) => (value != null && value !== "" ? Number(value) : undefined);
    return {
      ...payload,
      exp: toNumber(payload?.exp),
      tver: toNumber(payload?.tver),
      estado: toNumber(payload?.estado),
      empresaId: toNumber(payload?.empresaId),
      rolId: toNumber(payload?.rolId),
    };
  } catch {
    return {};
  }
};

export const hasValidToken = () => {
  const token = localStorage.getItem("token");
  const expiration = Number(localStorage.getItem("token_expiration"));

  return Boolean(token && expiration && Date.now() < expiration);
};

export const clearSessionStorage = () => {
  [...SESSION_KEYS, "onboardingPersonaId"].forEach((key) => localStorage.removeItem(key));
};

/**
 * Indica el paso pendiente del onboarding según el estado y el `onboardingStep` del token.
 * @param {string} [token] Token a revisar; por defecto, el guardado.
 * @returns {"PERSONA"|"EMPRESA"|null}
 */
export const getOnboardingStep = (token = localStorage.getItem("token")) => {
  if (!token) return null;
  const { estado, onboardingStep } = decodeJwt(token);
  if (onboardingStep && ONBOARDING_STEP_PATHS[onboardingStep]) return onboardingStep;
  return ONBOARDING_STEP_BY_STATE[estado] ?? null;
};

/**
 * Ruta donde debe quedar una sesión válida: el paso pendiente del onboarding o el dashboard.
 * @returns {string}
 */
export const resolveSessionHome = () => {
  const step = getOnboardingStep();
  return step ? ONBOARDING_STEP_PATHS[step] : "/dashboard";
};

/**
 * Guarda una sesión nueva y borra los datos de la anterior.
 * Se usa al iniciar sesión y cada vez que el backend renueva el token en el onboarding.
 * @param {string} token Token recibido del backend.
 * @param {Object} [context] Datos que acompañan al token.
 * @param {number|string} [context.empresaId] Empresa activa.
 * @param {number|string} [context.rolId] Rol activo.
 * @param {string} [context.empresaNombre] Nombre de la empresa activa.
 * @param {Array<Object>} [context.rolesByCompany] Empresas y roles del usuario.
 * @param {string} [context.nombrePersona] Nombre visible del usuario.
 * @param {string} [context.onboardingStep] Paso pendiente que informa el backend.
 */
export const persistSession = (
  token,
  { empresaId, rolId, empresaNombre, rolesByCompany = [], nombrePersona, onboardingStep } = {}
) => {
  const claims = decodeJwt(token);
  const expiration = claims.exp ? claims.exp * 1000 : Date.now() + DEFAULT_TOKEN_LIFETIME_MS;
  const resolvedEmpresaId = empresaId ?? claims.empresaId ?? rolesByCompany[0]?.empresaId;
  const resolvedRolId = rolId ?? claims.rolId ?? rolesByCompany[0]?.rolId;
  const resolvedEmpresaNombre =
    empresaNombre ||
    rolesByCompany.find(
      (item) => String(item.empresaId) === String(resolvedEmpresaId) && String(item.rolId) === String(resolvedRolId)
    )?.empresaNombre ||
    rolesByCompany[0]?.empresaNombre ||
    "";
  const step = onboardingStep ?? getOnboardingStep(token);

  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
  localStorage.setItem("token", token);
  localStorage.setItem("token_expiration", String(expiration));
  localStorage.setItem("rolesByCompany", JSON.stringify(rolesByCompany));
  if (claims.tver != null) localStorage.setItem("tver", String(claims.tver));
  if (resolvedEmpresaId != null) localStorage.setItem("empresaId", String(resolvedEmpresaId));
  if (resolvedRolId != null) localStorage.setItem("rolId", String(resolvedRolId));
  if (resolvedEmpresaNombre) localStorage.setItem("empresaNombre", resolvedEmpresaNombre);
  if (nombrePersona) localStorage.setItem("nombrePersona", String(nombrePersona));
  if (step) localStorage.setItem("onboardingStep", step);
};
