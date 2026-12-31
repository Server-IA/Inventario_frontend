/*=============================================================================
 Nombre del archivo : authResponses.js
 Descripcion        : Interpreta las respuestas de registro, verificación y
                      reenvío, y controla la espera entre reenvíos.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-30 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Respuestas de autenticación del autorregistro.
 * @module authResponses
 */
import { useEffect, useState } from "react";

export const AUTH_CODES = {
  REGISTRATION_CREATED: "REGISTRATION_CREATED",
  VERIFICATION_RESSENT: "VERIFICATION_RESSENT",
  ACCOUNT_VERIFIED_INCOMPLETE: "ACCOUNT_VERIFIED_INCOMPLETE",
  ACCOUNT_EXISTS: "ACCOUNT_EXISTS",
  ACCOUNT_NOT_FOUND: "ACCOUNT_NOT_FOUND",
  ACCOUNT_VERIFIED: "ACCOUNT_VERIFIED",
  VERIFICATION_INVALID_OR_EXPIRED: "VERIFICATION_INVALID_OR_EXPIRED",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
  NETWORK_ERROR: "NETWORK_ERROR",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
};

export const DEFAULT_RESEND_COOLDOWN_SECONDS = 60;
export const VERIFICATION_EMAIL_STORAGE_KEY = "verificationEmail";

const UNVERIFIED_HINT = /no verificad|not verified|unverified|reenvi|resent/i;

/**
 * Deduce el código cuando el backend responde con el formato anterior (sin `code`).
 * @param {number} status Estado HTTP.
 * @param {string} text Texto de `detail` o `message`.
 * @returns {string}
 */
const inferLegacyCode = (status, text) => {
  if (status === 429) return AUTH_CODES.RATE_LIMIT_EXCEEDED;
  if ([400, 403, 409].includes(status)) {
    return UNVERIFIED_HINT.test(text) ? AUTH_CODES.VERIFICATION_RESSENT : AUTH_CODES.ACCOUNT_EXISTS;
  }
  return AUTH_CODES.UNKNOWN_ERROR;
};

/**
 * Lee los segundos de espera del cuerpo o del encabezado `Retry-After`.
 * @param {Object} data Cuerpo de la respuesta.
 * @param {Object} headers Encabezados de la respuesta.
 * @returns {number|null}
 */
const readRetryAfter = (data, headers) => {
  const raw = data?.retryAfterSeconds ?? headers?.["retry-after"];
  const seconds = Number(raw);
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : null;
};

/**
 * Convierte la respuesta o el error de axios en un resultado único.
 * Acepta el formato nuevo (`success`, `code`, `message`) y el anterior
 * (ProblemDetail con `detail` y estado 400, 403 o 409).
 * @param {Object} [params] Respuesta o error de la petición.
 * @param {Object} [params.response] Respuesta de axios.
 * @param {Object} [params.error] Error de axios.
 * @returns {{ code: string, success: boolean, message: string, status: number|null, retryAfterSeconds: number|null }}
 */
export const resolveAuthOutcome = ({ response, error } = {}) => {
  if (error && !error.response) {
    return { code: AUTH_CODES.NETWORK_ERROR, success: false, message: "", status: null, retryAfterSeconds: null };
  }

  const source = error ? error.response : response;
  const status = source?.status ?? null;
  const data = source?.data && typeof source.data === "object" ? source.data : {};
  const message = String(data.message ?? data.detail ?? "");
  const code = data.code ?? (error ? inferLegacyCode(status, message) : AUTH_CODES.REGISTRATION_CREATED);
  const success = typeof data.success === "boolean" ? data.success : !error;

  return {
    code,
    success,
    message,
    status,
    retryAfterSeconds: code === AUTH_CODES.RATE_LIMIT_EXCEEDED ? readRetryAfter(data, source?.headers) : null,
  };
};

/**
 * Escribe una espera en minutos y segundos para que se lea fácil ("9 min 53 s").
 * @param {function} t Función de traducción.
 * @param {number} totalSeconds Segundos de espera.
 * @returns {string}
 */
export const formatWait = (t, totalSeconds) => {
  const total = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (minutes === 0) return t("auth.time.seconds", { seconds });
  if (seconds === 0) return t("auth.time.minutes", { minutes });
  return t("auth.time.minutesSeconds", { minutes, seconds });
};

/**
 * Cuenta regresiva para bloquear reenvíos inmediatos.
 * @returns {{ secondsLeft: number, start: function(number): void }}
 */
export const useCooldown = () => {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timerId = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearTimeout(timerId);
  }, [secondsLeft]);

  return { secondsLeft, start: (seconds) => setSecondsLeft(Math.max(0, Math.ceil(seconds))) };
};
