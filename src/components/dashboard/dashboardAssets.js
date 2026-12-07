/*=============================================================================
 Nombre del archivo : dashboardAssets.js
 Descripcion        : Assets compartidos de tarjetas del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Centraliza assets visuales  |
 |            |         |                      | de tarjetas del dashboard.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
export const buildPublicAssetUrl = (
  assetPath,
  basePath =
    (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) ||
    process.env.PUBLIC_URL ||
    "/",
) => {
  const normalizedBase = String(basePath || "/").replace(/\/+$/, "");
  const normalizedAssetPath = String(assetPath || "").replace(/^\/+/, "");

  return `${normalizedBase}/${normalizedAssetPath}`.replace(/^\/\//, "/");
};

export const cardImage = (name, basePath) =>
  buildPublicAssetUrl(`images/cards/${name}`, basePath);

const img1 = cardImage("1.jpg");
const img2 = cardImage("2.jpg");
const img7 = cardImage("7.jpg");
const persona = cardImage("persona.webp");
const rol = cardImage("rol.webp");
const tipo_identificacion = cardImage("tipo_identificacion.webp");
const empresa = cardImage("empresa.webp");
const tipo_evaluacion = cardImage("tipo_evaluacion.webp");
const pais = cardImage("pais.webp");
const tipo_sede = cardImage("tipo_sede.webp");
const sede = cardImage("sede.webp");
const tipo_bloque = cardImage("tipo_bloque.webp");
const bloque = cardImage("bloque.webp");
const grupo = cardImage("grupo.webp");
const tipo_espacio = cardImage("tipo_espacio.webp");
const espacio = cardImage("espacio.webp");
const almacen = cardImage("almacen.webp");
const seccion = cardImage("seccion.webp");
const subseccion = cardImage("subseccion.webp");
const tip_inventario = cardImage("tip_inventario.webp");
const inventario = cardImage("inventario.webp");
const ingredienteproductopresentacion = cardImage("ingredienteproductopresentacion.webp");
const presentacion_producto = cardImage("presentacion_producto.webp");
const presentacion = cardImage("presentacion.webp");
const producto_categoria = cardImage("producto_categoria.webp");
const marca = cardImage("marca.webp");
const ingrediente = cardImage("ingrediente.webp");
const tipo_produccion = cardImage("tipo_produccion.webp");
const produccion = cardImage("produccion.webp");
const proceso = cardImage("proceso.webp");
const tipo_movimiento = cardImage("tipo_movimiento.webp");
const movimiento = cardImage("movimiento.webp");
const unidad = cardImage("unidad.webp");
const productos = cardImage("productos.webp");
const proveedor = cardImage("proveedor.webp");
const pedido = cardImage("pedido.webp");
const orde_compra = cardImage("orde_compra.webp");
const kardexx = cardImage("kardexx.webp");
const ocupacion = cardImage("ocupacion.webp");
const r_pedidoo = cardImage("r_pedidoo.webp");
const r_kardexx = cardImage("r_kardexx.webp");
const r_factura = cardImage("r_factura.webp");
const prodcutos_vencidos = cardImage("prodcutos_vencidos.webp");
const r_orden_compra = cardImage("r_orden_compra.webp");
const pedido_coti = cardImage("pedido_coti.webp");
const rol_empresa = cardImage("rol_empresa.webp");
const tipo_unidad = cardImage("tipo_unidad.webp");
const categoria_estado = cardImage("categoria_estado.webp");
const estado = cardImage("estado.webp");

export const defaultDashboardCardImage = img1;

export const moduleImages = {
  EmpresaRol: rol_empresa,
  Usuario: persona,
  PedidoCotizacion: pedido_coti,
  persona,
  rol,
  tipoidentificacion: tipo_identificacion,
  tipo_evaluacion,
  empresa,
  localizacion_geografica: pais,
  grupo,
  tipo_sede,
  sede,
  tipo_bloque,
  bloque,
  tipo_espacio,
  espacio,
  almacen,
  seccion,
  subseccion,
  tipo_inventario: tip_inventario,
  Inventario: inventario,
  IngredientePresentacionProducto: ingredienteproductopresentacion,
  presentacion_producto,
  presentacion,
  producto_categoria,
  marca,
  ingrediente,
  tipo_produccion,
  produccion,
  Proceso: proceso,
  tipo_movimiento,
  movimiento,
  unidad,
  producto: productos,
  proveedor,
  r_pedido: pedido,
  OrdenCompra: orde_compra,
  kardex: kardexx,
  Ocupacion: ocupacion,
  RE_pedido: r_pedidoo,
  RE_kardex: r_kardexx,
  RE_pv: prodcutos_vencidos,
  RE_oc: r_orden_compra,
  RE_fc: r_factura,
  media_card: img7,
  evaluacion_item: img2,
  pedido,
  tipo_unidad,
  CategoriaEstado: categoria_estado,
  Estado: estado,
};
