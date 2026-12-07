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
=============================================================================*/
export const hasValidToken = () => {
  const token = localStorage.getItem("token");
  const expiration = Number(localStorage.getItem("token_expiration"));

  return Boolean(token && expiration && Date.now() < expiration);
};

export const clearSessionStorage = () => {
  [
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
    "onboardingPersonaId",
  ].forEach((key) => localStorage.removeItem(key));
};
