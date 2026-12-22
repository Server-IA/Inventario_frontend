/*=============================================================================
 Nombre del archivo : dashboardTranslationGroups.js
 Descripcion        : Define los grupos i18n necesarios por seccion y modulo.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Mapea bloques de traduccion |
 |            |         |                      | para carga diferida.        |
 | 2026-12-10 | 0.5.0   | Cesar Medina         | Agrega el grupo de          |
 |            |         |                      | traducciones de Produccion. |
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Grupo propio de Tipo de sede.|
 | 2026-12-20 | 0.4.0   | Laura Nossa          | Grupo propio de Grupo.      |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Grupo propio de Tipo de     |
 |            |         |                      | bloque.                     |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Grupo propio de Bloque.     |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Grupos propios de Espacio y |
 |            |         |                      | Tipo de espacio.            |
 | 2026-12-21 | 0.4.0   | Laura Nossa          | Grupos propios de Sección y |
 |            |         |                      | Subsección.                 |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import { defaultTranslationGroups, translationGroups } from "@/i18n.js";
import { toMenuKey } from "@/routes/dashboardRouting.js";

const businessTranslationGroups = translationGroups.filter(
  (group) => !defaultTranslationGroups.includes(group),
);

const dashboardModuleTranslationGroups = {
  Usuario: ["usuario"],
  EmpresaRol: ["empresaRol", "empresa", "usuario"],
  empresa: ["empresa"],
  persona: ["empresa"],
  proveedor: ["empresa", "ordenCompra"],
  PedidoCotizacion: ["pedido"],
  pedido: ["pedido"],
  produccion: ["produccion"],
  almacen: ["almacen"],
  espacio: ["espacio"],
  tipo_espacio: ["tipoEspacio"],
  seccion: ["seccion"],
  subseccion: ["subseccion"],
  bloque: ["bloque"],
  tipo_bloque: ["tipoBloque"],
  tipo_sede: ["tipoSede"],
  grupo: ["grupo"],
  sede: ["sede"],
  localizacion_geografica: ["localizacionGeografica"],
  pais: ["localizacionGeografica"],
  departamento: ["localizacionGeografica"],
  municipio: ["localizacionGeografica"],
  kardex: ["kardex"],
  movimiento: ["kardex"],
  tipo_movimiento: ["kardex"],
  OrdenCompra: ["ordenCompra", "empresa"],
  RE_oc: ["ordenCompra", "empresa"],
  Inventario: ["almacen", "vencimiento"],
  producto: ["almacen", "vencimiento"],
  presentacion_producto: ["almacen", "vencimiento"],
  presentacion: ["almacen", "vencimiento"],
  producto_categoria: ["almacen", "vencimiento"],
  ingrediente: ["almacen", "vencimiento"],
  IngredientePresentacionProducto: ["almacen", "vencimiento"],
  tipo_inventario: ["almacen", "vencimiento"],
  RE_pv: ["vencimiento", "almacen"],
  "tipo-costo-indirecto": ["costos"],
};

const uniqueGroups = (groups = []) => [...new Set(groups.filter(Boolean))];

export const extractTranslationGroupFromText = (text) => {
  const normalizedText = String(text || "").trim();

  if (!normalizedText.includes(".")) {
    return null;
  }

  const [group] = normalizedText.split(".");
  return translationGroups.includes(group) ? group : null;
};

export const getDashboardSectionTranslationGroups = (children = []) =>
  uniqueGroups(
    children.flatMap((child) => {
      const inferredGroup = extractTranslationGroupFromText(child?.text);
      return inferredGroup ? [inferredGroup] : [];
    }),
  );

export const getDashboardModuleTranslationGroups = (moduleKey = "") => {
  const normalizedModuleKey = toMenuKey(moduleKey);

  return uniqueGroups(
    dashboardModuleTranslationGroups[normalizedModuleKey] || businessTranslationGroups,
  );
};

