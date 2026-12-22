/*=============================================================================
 Nombre del archivo : empresaLogo.js
 Descripcion        : Carga del logo de una empresa como imagen.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Creación del archivo.       |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
/**
 * Logo de la empresa.
 * @module empresaLogo
 */
import axios from "@/lib/http.js";

/**
 * Descarga el logo de la empresa y devuelve una URL local para mostrarlo.
 * El detalle solo trae el nombre del archivo, así que la imagen se pide aparte.
 * Quien la use debe liberarla con `URL.revokeObjectURL`.
 * @param {number|string} empresaId Empresa dueña del logo.
 * @returns {Promise<string>} URL local, o cadena vacía si no tiene logo.
 */
export const loadEmpresaLogoUrl = async (empresaId) => {
  try {
    const { data } = await axios.get(`/v1/empresas/${empresaId}/logo`, { responseType: "blob" });
    return data ? URL.createObjectURL(data) : "";
  } catch {
    return "";
  }
};
