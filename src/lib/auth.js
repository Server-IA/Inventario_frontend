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
 | 2026-12-11 | 0.5.0   | Cesar Medina         | Centraliza la lectura del   |
 |            |         |                      | contexto activo de sesión.  |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-11 | 0.5.0   | Cesar Medina         | Persiste banderas del       |
 |            |         |                      | contexto predeterminado.    |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
const LOGIN_CONTEXT_STATUS_KEY = "loginContextStatus";

export const hasValidToken = () => {
  const token = localStorage.getItem("token");
  const expiration = Number(localStorage.getItem("token_expiration"));

  return Boolean(token && expiration && Date.now() < expiration);
};

const parseStoredRolesByCompany = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("rolesByCompany") || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const normalizeComparableText = (value = "") =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .trim();

export const isSystemAdministratorRole = (roleName = "") => {
  const normalized = normalizeComparableText(roleName);
  return (
    normalized.includes("administrador del sistema") ||
    normalized.includes("administrador sistema")
  );
};

export const getActiveContextInfo = () => {
  const rolesByCompany = parseStoredRolesByCompany();
  const empresaId = localStorage.getItem("empresaId");
  const rolId = localStorage.getItem("rolId");

  const byContext = rolesByCompany.find(
    (item) =>
      String(item?.empresaId ?? "") === String(empresaId ?? "") &&
      String(item?.rolId ?? "") === String(rolId ?? ""),
  );
  const byRoleId = rolesByCompany.find(
    (item) => String(item?.rolId ?? "") === String(rolId ?? ""),
  );

  const empresaNombre =
    localStorage.getItem("empresaNombre") || byContext?.empresaNombre || "";
  const rolNombre =
    localStorage.getItem("rolNombre") ||
    byContext?.rolNombre ||
    byRoleId?.rolNombre ||
    "";
  const nombrePersona = localStorage.getItem("nombrePersona") || "";

  const uniqueAssignments = new Set(
    rolesByCompany.map((item) => `${item?.empresaId ?? ""}:${item?.rolId ?? ""}`),
  );

  return {
    empresaId: empresaId ? String(empresaId) : "",
    rolId: rolId ? String(rolId) : "",
    empresaNombre,
    rolNombre,
    nombrePersona,
    rolesByCompany,
    hasActiveContext: Boolean(empresaNombre || rolNombre),
    hasSingleContext: uniqueAssignments.size === 1 && rolesByCompany.length > 0,
    isSystemAdministrator: isSystemAdministratorRole(rolNombre),
  };
};

export const persistLoginContextStatus = ({
  contextoPredeterminadoAplicado = false,
  contextoPredeterminadoLimpiado = false,
} = {}) => {
  const payload = {
    contextoPredeterminadoAplicado: Boolean(contextoPredeterminadoAplicado),
    contextoPredeterminadoLimpiado: Boolean(contextoPredeterminadoLimpiado),
  };

  if (!payload.contextoPredeterminadoAplicado && !payload.contextoPredeterminadoLimpiado) {
    sessionStorage.removeItem(LOGIN_CONTEXT_STATUS_KEY);
    return payload;
  }

  sessionStorage.setItem(LOGIN_CONTEXT_STATUS_KEY, JSON.stringify(payload));
  return payload;
};

export const getLoginContextStatus = () => {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(LOGIN_CONTEXT_STATUS_KEY) || "{}");
    return {
      contextoPredeterminadoAplicado: Boolean(parsed?.contextoPredeterminadoAplicado),
      contextoPredeterminadoLimpiado: Boolean(parsed?.contextoPredeterminadoLimpiado),
    };
  } catch {
    return {
      contextoPredeterminadoAplicado: false,
      contextoPredeterminadoLimpiado: false,
    };
  }
};

export const clearLoginContextStatus = () => {
  sessionStorage.removeItem(LOGIN_CONTEXT_STATUS_KEY);
};

export const clearSessionStorage = () => {
  clearLoginContextStatus();
  [
    "token",
    "accessToken",
    "refreshToken",
    "token_expiration",
    "tver",
    "empresaId",
    "rolId",
    "empresaNombre",
    "rolNombre",
    "rolesByCompany",
    "nombrePersona",
    "onboardingPersonaId",
  ].forEach((key) => localStorage.removeItem(key));
};
