/*=============================================================================
 Nombre del archivo : verifyClient.js
 Descripcion        : Cliente público para verificar el correo y pedir otro
                      enlace de verificación.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-30 | 0.4.0   | Laura Nossa          | Agrega el reenvío del enlace|
 |            |         |                      | y quita el log de la URL.   |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Llamadas públicas de verificación de correo, sin token de sesión.
 * @module verifyClient
 */
import axios from "axios";
import { resolveAppLanguage } from "@/i18n.js";

const BACKEND_BASE = (import.meta.env.VITE_BACKEND_URI || "").replace(/\/api\/?$/, "");

const verifyAxios = axios.create({
  baseURL: BACKEND_BASE,
  headers: { "Content-Type": "application/json" },
});

/**
 * Verifica la cuenta con el token del enlace.
 * @param {string} token Token recibido por correo.
 * @returns {Promise<Object>} Respuesta de axios.
 */
export function verifyEmail(token) {
  return verifyAxios.get("/auth/verify", {
    params: { token },
    headers: { Authorization: undefined, "Accept-Language": resolveAppLanguage() },
  });
}

/**
 * Pide al backend un nuevo correo de verificación.
 * @param {string} email Correo de la cuenta pendiente.
 * @returns {Promise<Object>} Respuesta de axios.
 */
export function resendVerification(email) {
  const language = resolveAppLanguage();
  return verifyAxios.post(
    "/auth/resend-verification",
    { email, language },
    { headers: { Authorization: undefined, "Accept-Language": language } }
  );
}
