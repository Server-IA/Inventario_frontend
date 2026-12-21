/*=============================================================================
 Nombre del archivo : coordinates.js
 Descripcion        : Ayudas para latitud y longitud en los formularios.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Creación del archivo.                         |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * Ayudas para coordenadas guardadas como texto "lat, lon".
 * @module coordinates
 */

/**
 * Separa el texto "lat, lon" que guarda el backend en dos campos.
 * @param {string} value Coordenadas guardadas.
 * @returns {{latitud: string, longitud: string}}
 */
export const splitCoordinates = (value) => {
  const parts = String(value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length === 2 ? { latitud: parts[0], longitud: parts[1] } : { latitud: "", longitud: "" };
};

/**
 * Une latitud y longitud en el texto que guarda el backend.
 * @param {string} latitud Latitud en grados decimales.
 * @param {string} longitud Longitud en grados decimales.
 * @returns {string|null} "lat, lon" o `null` si están vacías.
 */
export const joinCoordinates = (latitud, longitud) => (latitud !== "" ? `${latitud}, ${longitud}` : null);

/**
 * Deja solo dígitos, punto y signo menos.
 * @param {string} value Texto escrito.
 * @returns {string}
 */
export const cleanCoordinate = (value) => String(value ?? "").replace(/[^0-9.-]/g, "");

/**
 * Valida que vengan las dos coordenadas o ninguna, y que estén en rango.
 * @param {string} latitud Latitud escrita.
 * @param {string} longitud Longitud escrita.
 * @param {{both: string, latitude: string, longitude: string}} messages Mensajes ya traducidos.
 * @returns {Object} Errores por campo (`latitud`, `longitud`).
 */
export const validateCoordinates = (latitud, longitud, messages) => {
  const errors = {};
  const hasLat = latitud !== "";
  const hasLon = longitud !== "";
  if (hasLat !== hasLon) {
    errors[hasLat ? "longitud" : "latitud"] = messages.both;
    return errors;
  }
  if (!hasLat) return errors;
  const lat = Number(latitud);
  const lon = Number(longitud);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) errors.latitud = messages.latitude;
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) errors.longitud = messages.longitude;
  return errors;
};

/**
 * Pide al navegador la ubicación actual.
 * @returns {Promise<{latitud: string, longitud: string}>}
 */
export const getCurrentCoordinates = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("geolocation"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitud: coords.latitude.toFixed(5), longitud: coords.longitude.toFixed(5) }),
      reject
    );
  });
