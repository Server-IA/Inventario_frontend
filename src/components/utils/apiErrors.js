/*=============================================================================
 Nombre del archivo : apiErrors.js
 Descripcion        : Ayudas para mostrar al usuario los errores del backend.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Creación del archivo.                         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Ayudas para los errores de la API.
 * @module apiErrors
 */

/**
 * Arma el texto de error para el usuario a partir de la respuesta del backend.
 * Usa el `detail` recibido; sin respuesta, avisa de la conexión perdida.
 * @param {Object} error Error de axios.
 * @param {function} t Función de traducción.
 * @param {string} fallbackKey Clave i18n cuando el backend no manda `detail`.
 * @returns {string}
 */
export const resolveErrorText = (error, t, fallbackKey) => {
  if (!error?.response) return t("common.messages.connectionLost");
  const data = error.response.data;
  return data?.detail || data?.message || t(fallbackKey);
};

/**
 * Devuelve el mapa de errores por campo que manda el backend en un 400.
 * @param {Object} error Error de axios.
 * @returns {Object}
 */
export const resolveFieldErrors = (error) => {
  const fieldErrors = error?.response?.data?.errors;
  return fieldErrors && typeof fieldErrors === "object" && !Array.isArray(fieldErrors) ? fieldErrors : {};
};
