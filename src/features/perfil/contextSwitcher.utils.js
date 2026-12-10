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
=============================================================================*/
import axios from "axios";

import { getActiveContextInfo } from "@/lib/auth.js";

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

export const getGroupedContextOptions = () => {
  const activeContext = getActiveContextInfo();
  const rolesByCompany = parseRolesByCompany()
    .map((item) => ({
      ...item,
      empresaId: Number(item?.empresaId),
      rolId: Number(item?.rolId),
      empresaNombre: item?.empresaNombre ?? "",
      rolNombre: item?.rolNombre ?? item?.nombre ?? "",
    }))
    .filter((item) => Number.isFinite(item.empresaId) && Number.isFinite(item.rolId));

  const activeEmpresaId = Number(activeContext?.empresaId || 0);
  const activeRolId = Number(activeContext?.rolId || 0);

  const currentCompanyRoles = rolesByCompany
    .filter((item) => item.empresaId === activeEmpresaId)
    .sort((left, right) => {
      const leftScore = left.rolId === activeRolId ? -1 : 0;
      const rightScore = right.rolId === activeRolId ? -1 : 0;
      return leftScore - rightScore || String(left.rolNombre).localeCompare(String(right.rolNombre));
    });

  const companiesMap = new Map();

  rolesByCompany.forEach((item) => {
    const existing = companiesMap.get(item.empresaId) ?? {
      empresaId: item.empresaId,
      empresaNombre: item.empresaNombre,
      roles: [],
    };

    existing.roles.push(item);
    companiesMap.set(item.empresaId, existing);
  });

  const otherCompanies = [...companiesMap.values()]
    .filter((item) => item.empresaId !== activeEmpresaId)
    .map((item) => {
      const preferredRole =
        item.roles.find((role) => role.rolId === activeRolId) ??
        item.roles[0] ??
        {};

      return {
        empresaId: item.empresaId,
        empresaNombre: item.empresaNombre,
        preferredRolId: preferredRole?.rolId ? Number(preferredRole.rolId) : null,
        preferredRolNombre: preferredRole?.rolNombre ?? "",
        roles: item.roles,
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
  };
};

export const switchSessionContext = async ({ empresaId, rolId }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
  }

  const payload = {
    empresaId: Number(empresaId),
    rolId: Number(rolId),
  };

  const { data } = await axios.post(
    `${import.meta.env.VITE_BACKEND_URI}/auth/switch-context`,
    payload,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  const newToken = data?.token;
  if (!newToken) {
    throw new Error("Respuesta inválida del servidor (sin token).");
  }

  const rolesByCompany = parseRolesByCompany();
  const selectedAssignment = rolesByCompany.find(
    (item) =>
      Number(item?.empresaId) === payload.empresaId &&
      Number(item?.rolId) === payload.rolId,
  );
  const { exp, tver } = decodeJwt(newToken);
  const expiration = exp ? exp * 1000 : Date.now() + 3 * 60 * 60 * 1000;

  localStorage.setItem("token", newToken);
  localStorage.setItem("token_expiration", String(expiration));
  if (typeof tver !== "undefined") {
    localStorage.setItem("tver", String(tver));
  }
  localStorage.setItem("empresaId", String(payload.empresaId));
  localStorage.setItem("rolId", String(payload.rolId));

  if (selectedAssignment?.empresaNombre) {
    localStorage.setItem("empresaNombre", selectedAssignment.empresaNombre);
  }
  if (selectedAssignment?.rolNombre) {
    localStorage.setItem("rolNombre", selectedAssignment.rolNombre);
  }

  window.dispatchEvent(new Event("auth:updated"));

  return data;
};
