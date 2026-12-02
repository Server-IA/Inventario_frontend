/*=============================================================================
 Nombre del archivo : http.js
 Descripcion        : Cliente HTTP principal reubicado en la capa lib del frontend.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio                        |
 +------------+---------+----------------------+-----------------------------------------------+
 | 2026-05-08 | 0.4.0   | Cesar Medina         | Creación original del cliente Axios.          |
 | 2026-12-03 | 0.4.0   | Cesar Medina         | Se reubica axiosConfig hacia src/lib/http.    |
 +------------+---------+----------------------+-----------------------------------------------+
=============================================================================*/
/**
 * @module lib/http
 * @description Configura el cliente Axios principal con `Authorization` y
 * `Accept-Language` para las rutas servidas desde `/api`.
 */
import axios from "axios";
import { resolveAppLanguage } from "../app/i18n.js";

const instance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URI + "/api",
  headers: { "Content-Type": "application/json" },
});

instance.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};
    config.headers["Accept-Language"] = resolveAppLanguage();

    if (config.skipAuth) {
      if (config.headers.Authorization) delete config.headers.Authorization;
      config.headers = { ...config.headers, Authorization: undefined };
      return config;
    }

    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (config.headers.Authorization) {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default instance;
