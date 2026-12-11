/*=============================================================================
 Nombre del archivo : contextSwitcher.utils.js
 Descripcion        : Utilidades para listar y cambiar el contexto activo.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-11 | 0.5.0   | Cesar Medina         | Centraliza opciones y       |
 |            |         |                      | cambio de contexto rápido.  |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-11 | 0.5.0   | Cesar Medina         | Integra quick-options y     |
 |            |         |                      | switch-context con backend. |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import http from "@/lib/http.js";
import { getActiveContextInfo, isSystemAdministratorRole } from "@/lib/auth.js";

const AUTH_BACKEND_BASE = (import.meta.env.VITE_BACKEND_URI || "").replace(/\/api\/?$/, "");

const buildAuthUrl = (path = "") => {
  const normalizedPath = String(path || "").startsWith("/")
    ? String(path || "")
    : `/${String(path || "")}`;

  return `${AUTH_BACKEND_BASE}${normalizedPath}`;
};

const parseRolesByCompany = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("rolesByCompany") || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const decodeJwt = (jwt = "") => {
  try {
    const [, payload] = jwt.split(".");
    if (!payload) return {};
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return {};
  }
};

const normalizeId = (value) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
};

const asText = (value = "") => String(value ?? "").trim();

const getCollection = (...candidates) => {
  const found = candidates.find((candidate) => Array.isArray(candidate));
  return Array.isArray(found) ? found : [];
};

const normalizeRoleOption = (item = {}) => ({
  empresaId: normalizeId(item?.empresaId ?? item?.companyId ?? item?.empresa?.id),
  rolId: normalizeId(item?.rolId ?? item?.roleId ?? item?.rol?.id),
  empresaNombre: asText(
    item?.empresaNombre ??
      item?.companyName ??
      item?.empresa?.nombre ??
      item?.empresa?.name,
  ),
  rolNombre: asText(
    item?.rolNombre ??
      item?.roleName ??
      item?.rol?.nombre ??
      item?.rol?.name ??
      item?.nombre,
  ),
  rolCodigo: asText(
    item?.rolCodigo ??
      item?.roleCode ??
      item?.codigoRol ??
      item?.rol?.codigo ??
      item?.code,
  ),
  rolDescripcion: asText(
    item?.rolDescripcion ??
      item?.roleDescription ??
      item?.descripcionRol ??
      item?.descripcion ??
      item?.rol?.descripcion ??
      item?.description,
  ),
  rememberAsDefault:
    item?.rememberAsDefault ?? item?.recordarComoPredeterminado ?? true,
});

const normalizeCompanyOption = (item = {}) => ({
  empresaId: normalizeId(item?.empresaId ?? item?.companyId ?? item?.empresa?.id),
  empresaNombre: asText(
    item?.empresaNombre ??
      item?.companyName ??
      item?.empresa?.nombre ??
      item?.empresa?.name,
  ),
  preferredRolId: normalizeId(
    item?.preferredRolId ??
      item?.rolPreferidoId ??
      item?.suggestedRolId ??
      item?.rolSugeridoId ??
      item?.rolId,
  ),
  preferredRolNombre: asText(
    item?.preferredRolNombre ??
      item?.rolPreferidoNombre ??
      item?.suggestedRolNombre ??
      item?.rolSugeridoNombre ??
      item?.rolNombre,
  ),
  shouldOpenRoleSelector: Boolean(
    item?.shouldOpenRoleSelector ??
      item?.debeAbrirSelectorRol ??
      item?.requiresRoleSelection ??
      item?.requiereSeleccionRol ??
      false,
  ),
  rememberAsDefault:
    item?.rememberAsDefault ?? item?.recordarComoPredeterminado ?? true,
});

const normalizeSearchRoleOption = (item = {}, company = {}) => ({
  empresaId: normalizeId(item?.empresaId ?? company?.empresaId ?? company?.companyId),
  rolId: normalizeId(item?.rolId ?? item?.roleId ?? item?.rol?.id),
  rolNombre: asText(
    item?.rolNombre ??
      item?.roleName ??
      item?.rol?.nombre ??
      item?.rol?.name ??
      item?.nombre,
  ),
  rolDescripcion: asText(
    item?.rolDescripcion ??
      item?.roleDescription ??
      item?.descripcionRol ??
      item?.descripcion ??
      item?.rol?.descripcion ??
      item?.description,
  ),
  rolCodigo: asText(
    item?.rolCodigo ??
      item?.roleCode ??
      item?.codigoRol ??
      item?.rol?.codigo ??
      item?.code,
  ),
  enUso: Boolean(item?.enUso ?? item?.inUse ?? false),
  coincideBusqueda: Boolean(
    item?.coincideBusqueda ?? item?.matchesSearch ?? item?.searchMatch ?? false,
  ),
});

const normalizeSearchCompanyResult = (item = {}) => ({
  empresaId: normalizeId(item?.empresaId ?? item?.companyId ?? item?.empresa?.id),
  empresaNombre: asText(
    item?.empresaNombre ??
      item?.companyName ??
      item?.empresa?.nombre ??
      item?.empresa?.name,
  ),
  isCurrent: Boolean(item?.actual ?? item?.isCurrent ?? false),
  coincidePorEmpresa: Boolean(
    item?.coincidePorEmpresa ?? item?.matchesCompany ?? item?.companyMatch ?? false,
  ),
  roleCount:
    Number(item?.cantidadRolesDisponibles ?? item?.availableRoleCount ?? item?.rolesDisponibles?.length) ||
    0,
  roles: getCollection(item?.rolesDisponibles, item?.availableRoles, item?.roles)
    .map((role) => normalizeSearchRoleOption(role, item))
    .filter((role) => role.rolId),
});

const normalizeActiveContext = (payload = {}) => {
  const currentContext =
    payload?.currentContext ??
    payload?.contextoActual ??
    payload?.activeContext ??
    payload?.data?.currentContext ??
    payload?.data?.contextoActual ??
    {};

  const fallback = getActiveContextInfo();
  const empresaId = normalizeId(
    currentContext?.empresaId ?? currentContext?.companyId ?? fallback?.empresaId,
  );
  const rolId = normalizeId(
    currentContext?.rolId ?? currentContext?.roleId ?? fallback?.rolId,
  );
  const empresaNombre = asText(
    currentContext?.empresaNombre ??
      currentContext?.companyName ??
      fallback?.empresaNombre,
  );
  const rolNombre = asText(
    currentContext?.rolNombre ??
      currentContext?.roleName ??
      fallback?.rolNombre,
  );

  return {
    ...fallback,
    empresaId: empresaId ? String(empresaId) : fallback?.empresaId ?? "",
    rolId: rolId ? String(rolId) : fallback?.rolId ?? "",
    empresaNombre,
    rolNombre,
    hasActiveContext: Boolean(empresaNombre || rolNombre),
    isSystemAdministrator: isSystemAdministratorRole(rolNombre),
  };
};

const buildContextGroupsFromAssignments = (assignments = [], activeContext = getActiveContextInfo()) => {
  const normalizedAssignments = (Array.isArray(assignments) ? assignments : [])
    .map((item) => normalizeRoleOption(item))
    .filter((item) => item.empresaId && item.rolId);

  const activeEmpresaId = Number(activeContext?.empresaId || 0);
  const activeRolId = Number(activeContext?.rolId || 0);

  const currentCompanyRoles = normalizedAssignments
    .filter((item) => item.empresaId === activeEmpresaId)
    .sort((left, right) => {
      const leftScore = left.rolId === activeRolId ? -1 : 0;
      const rightScore = right.rolId === activeRolId ? -1 : 0;
      return (
        leftScore - rightScore ||
        String(left.rolNombre).localeCompare(String(right.rolNombre))
      );
    });

  const companiesMap = new Map();

  normalizedAssignments.forEach((item) => {
    const existing = companiesMap.get(item.empresaId) ?? {
      empresaId: item.empresaId,
      empresaNombre: item.empresaNombre,
      roles: [],
      preferredRolId: null,
      preferredRolNombre: "",
      shouldOpenRoleSelector: false,
      rememberAsDefault: true,
    };

    existing.roles.push(item);
    companiesMap.set(item.empresaId, existing);
  });

  const otherCompanies = [...companiesMap.values()]
    .filter((item) => item.empresaId !== activeEmpresaId)
    .map((item) => {
      const preferredRole =
        item.roles.find((role) => role.rolId === activeRolId) ?? item.roles[0] ?? {};

      return {
        ...item,
        preferredRolId: normalizeId(preferredRole?.rolId),
        preferredRolNombre: asText(preferredRole?.rolNombre),
        shouldOpenRoleSelector: item.roles.length > 1 && !preferredRole?.rolId,
      };
    })
    .sort((left, right) =>
      String(left.empresaNombre).localeCompare(String(right.empresaNombre)),
    );

  return {
    activeContext,
    currentCompanyRoles,
    otherCompanies,
    hasSingleContext: activeContext?.hasSingleContext ?? false,
    source: "local-storage",
  };
};

export const getStoredContextAssignments = () =>
  parseRolesByCompany()
    .map((item) => normalizeRoleOption(item))
    .filter((item) => item.empresaId && item.rolId);

export const getGroupedContextOptions = () =>
  buildContextGroupsFromAssignments(getStoredContextAssignments(), getActiveContextInfo());

export const normalizeQuickContextOptions = (payload = {}) => {
  const activeContext = normalizeActiveContext(payload);
  const fallbackGroups = buildContextGroupsFromAssignments(
    getStoredContextAssignments(),
    activeContext,
  );

  const currentCompanyRoles = getCollection(
    payload?.availableRolesInCurrentCompany,
    payload?.rolesDisponiblesEmpresaActual,
    payload?.currentCompanyRoles,
    payload?.rolesEmpresaActual,
    payload?.data?.availableRolesInCurrentCompany,
    payload?.data?.rolesDisponiblesEmpresaActual,
  )
    .map((item) => normalizeRoleOption({ ...item, empresaId: activeContext?.empresaId }))
    .filter((item) => item.rolId);

  const otherCompanies = getCollection(
    payload?.recentCompanies,
    payload?.empresasRecientes,
    payload?.otherCompanies,
    payload?.otrasEmpresas,
    payload?.data?.recentCompanies,
    payload?.data?.empresasRecientes,
  )
    .map((item) => normalizeCompanyOption(item))
    .filter((item) => item.empresaId)
    .slice(0, 5);

  return {
    activeContext,
    currentCompanyRoles:
      currentCompanyRoles.length > 0 ? currentCompanyRoles : fallbackGroups.currentCompanyRoles,
    otherCompanies:
      otherCompanies.length > 0 ? otherCompanies : fallbackGroups.otherCompanies.slice(0, 5),
    hasSingleContext:
      payload?.hasSingleContext ??
      payload?.contextoUnico ??
      activeContext?.hasSingleContext ??
      fallbackGroups.hasSingleContext,
    source: "quick-options",
  };
};

export const fetchQuickContextOptions = async () => {
  const { data } = await http.get(buildAuthUrl("/auth/context/quick-options"));
  return normalizeQuickContextOptions(data);
};

export const normalizeContextSearchResults = (payload = {}) => ({
  consulta: asText(payload?.consulta ?? payload?.query),
  totalEmpresas:
    Number(payload?.totalEmpresas ?? payload?.totalCompanies ?? payload?.empresas?.length) || 0,
  sinResultados: Boolean(payload?.sinResultados ?? payload?.noResults ?? false),
  mensaje: asText(payload?.mensaje ?? payload?.message),
  administradorSistema: Boolean(
    payload?.administradorSistema ?? payload?.systemAdministrator ?? false,
  ),
  indicativoAdministradorSistema: asText(
    payload?.indicativoAdministradorSistema ?? payload?.systemAdministratorIndicator,
  ),
  empresas: getCollection(payload?.empresas, payload?.companies)
    .map((item) => normalizeSearchCompanyResult(item))
    .filter((item) => item.empresaId)
    .sort((left, right) => {
      const leftScore = left?.isCurrent ? -1 : 0;
      const rightScore = right?.isCurrent ? -1 : 0;
      return leftScore - rightScore;
    }),
});

export const fetchContextSearchResults = async (query = "") => {
  const normalizedQuery = asText(query);
  const { data } = await http.get(buildAuthUrl("/auth/context/search"), {
    params: {
      q: normalizedQuery,
    },
  });

  return normalizeContextSearchResults(data);
};

const persistSessionContext = ({ token, empresaId, rolId, empresaNombre, rolNombre }) => {
  if (!token) {
    throw new Error("Respuesta inválida del servidor (sin token).");
  }

  const { exp, tver } = decodeJwt(token);
  const expiration = exp ? exp * 1000 : Date.now() + 3 * 60 * 60 * 1000;

  localStorage.setItem("token", token);
  localStorage.setItem("token_expiration", String(expiration));
  if (typeof tver !== "undefined") {
    localStorage.setItem("tver", String(tver));
  }
  if (empresaId) localStorage.setItem("empresaId", String(empresaId));
  if (rolId) localStorage.setItem("rolId", String(rolId));
  if (empresaNombre) localStorage.setItem("empresaNombre", empresaNombre);
  if (rolNombre) localStorage.setItem("rolNombre", rolNombre);
};

export const switchSessionContext = async ({
  empresaId,
  rolId,
  rememberAsDefault = false,
  contextMeta = {},
} = {}) => {
  if (!localStorage.getItem("token")) {
    throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
  }

  const payload = {
    empresaId: Number(empresaId),
    rolId: Number(rolId),
    rememberAsDefault,
  };

  const { data } = await http.post(buildAuthUrl("/auth/switch-context"), payload);
  const fallbackAssignment = getStoredContextAssignments().find(
    (item) =>
      Number(item?.empresaId) === payload.empresaId &&
      Number(item?.rolId) === payload.rolId,
  );
  const returnedContext = normalizeActiveContext(data);

  persistSessionContext({
    token: data?.token,
    empresaId: payload.empresaId,
    rolId: payload.rolId,
    empresaNombre:
      asText(returnedContext?.empresaNombre) ||
      asText(contextMeta?.empresaNombre) ||
      asText(fallbackAssignment?.empresaNombre),
    rolNombre:
      asText(returnedContext?.rolNombre) ||
      asText(contextMeta?.rolNombre) ||
      asText(fallbackAssignment?.rolNombre),
  });

  window.dispatchEvent(new Event("auth:updated"));

  return data;
};
