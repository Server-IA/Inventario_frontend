/*=============================================================================
 Nombre del archivo : moduleRegistry.js
 Descripcion        : Registro central transicional de módulos del dashboard.
===============================================================================
 CONTROL DE CAMBIOS
 +------------+---------+----------------------+-----------------------------+
 |   Fecha    | Versión |      Autor           | Descripción del cambio      |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Centraliza el registro de   |
 |            |         |                      | módulos para la Fase 04.    |
 +------------+---------+----------------------+-----------------------------+
 | 2026-12-07 | 0.4.0   | Cesar Medina         | Convierte el registro a     |
 |            |         |                      | carga diferida por módulo.  |
 +------------+---------+----------------------+-----------------------------+
=============================================================================*/
import { lazy } from "react";

const lazyModule = (importer) => lazy(importer);

export const moduleRegistry = {
  modulo: lazyModule(() => import("@/features/modulo/Modulo.jsx")),
  EmpresaRol: lazyModule(() => import("@/features/empresa-rol/EmpresaRol.jsx")),
  Usuario: lazyModule(() => import("@/features/usuario/Usuario.jsx")),
  PedidoCotizacion: lazyModule(() =>
    import("@/features/pedido-cotizacion/PedidoCotizacion.jsx"),
  ),
  Estado: lazyModule(() => import("@/features/estado/Estado.jsx")),
  tipoidentificacion: lazyModule(() =>
    import("@/features/tipo-identificacion/TipoIdentificacion.jsx"),
  ),
  roll: lazyModule(() => import("@/features/rol/Rol.jsx")),
  proveedor: lazyModule(() => import("@/features/proveedor/Proveedor.jsx")),
  localizacion_geografica: lazyModule(() =>
    import("@/features/localizacion-geografica/LocalizacionGeografica.jsx"),
  ),
  almacen: lazyModule(() => import("@/features/almacen/Almacen.jsx")),
  espacio: lazyModule(() => import("@/features/espacio/Espacio.jsx")),
  tipo_espacio: lazyModule(() => import("@/features/tipo-espacio/TipoEspacio.jsx")),
  bloque: lazyModule(() => import("@/features/bloque/Bloque.jsx")),
  tipo_bloque: lazyModule(() => import("@/features/tipo-bloque/TipoBloque.jsx")),
  tipo_sede: lazyModule(() => import("@/features/tipo-sede/TipoSede.jsx")),
  sede: lazyModule(() => import("@/features/sede/Sede.jsx")),
  presentacion_producto: lazyModule(() =>
    import("@/features/presentacion-producto/PresentacionProducto.jsx"),
  ),
  presentacion: lazyModule(() => import("@/features/presentacion/Presentacion.jsx")),
  producto_categoria: lazyModule(() =>
    import("@/features/producto-categoria/ProductoCategoria.jsx"),
  ),
  producto: lazyModule(() => import("@/features/producto/Producto.jsx")),
  produccion: lazyModule(() => import("@/features/produccion/Produccion.jsx")),
  marca: lazyModule(() => import("@/features/marca/Marca.jsx")),
  unidad: lazyModule(() => import("@/features/unidad/Unidad.jsx")),
  tipo_evaluacion: lazyModule(() =>
    import("@/features/tipo-evaluacion/TipoEvaluacion.jsx"),
  ),
  tipo_movimiento: lazyModule(() =>
    import("@/features/tipo-movimiento/TipoMovimiento.jsx"),
  ),
  tipo_produccion: lazyModule(() =>
    import("@/features/tipo-produccion/TipoProduccion.jsx"),
  ),
  persona: lazyModule(() => import("@/features/persona/Persona.jsx")),
  pedido: lazyModule(() => import("@/features/pedido/Pedido.jsx")),
  empresa: lazyModule(() => import("@/features/empresa/Empresa.jsx")),
  kardex: lazyModule(() => import("@/features/kardex/Kardex.jsx")),
  media_card: lazyModule(() => import("@/features/media-card/MediaCard.jsx")),
  evaluacion_item: lazyModule(() =>
    import("@/features/evaluacion-item/EvaluacionItem.jsx"),
  ),
  OrdenCompra: lazyModule(() => import("@/features/orden-compra/OrdenCompra.jsx")),
  Ocupacion: lazyModule(() => import("@/features/ocupacion/Ocupacion.jsx")),
  grupo: lazyModule(() => import("@/features/grupo/Grupo.jsx")),
  movimiento: lazyModule(() => import("@/features/movimiento/Movimiento.jsx")),
  Proceso: lazyModule(() => import("@/features/proceso/Proceso.jsx")),
  ingrediente: lazyModule(() => import("@/features/ingrediente/Ingrediente.jsx")),
  seccion: lazyModule(() => import("@/features/seccion/Seccion.jsx")),
  subseccion: lazyModule(() => import("@/features/subseccion/Subseccion.jsx")),
  tipo_inventario: lazyModule(() =>
    import("@/features/tipo-inventario/TipoInventario.jsx"),
  ),
  Inventario: lazyModule(() => import("@/features/inventario/Inventario.jsx")),
  IngredientePresentacionProducto: lazyModule(() =>
    import(
      "@/features/ingrediente-presentacion-producto/IngredientePresentacionProducto.jsx"
    ),
  ),
  RE_pedido: lazyModule(() => import("@/features/re-pedido/ReportePedido.jsx")),
  RE_kardex: lazyModule(() => import("@/features/re-kardex/ReporteKardex.jsx")),
  RE_pv: lazyModule(() =>
    import("@/features/re-producto-vencimiento/ReporteProductoVencimiento.jsx"),
  ),
  RE_oc: lazyModule(() => import("@/features/re-orden-compra/ReporteOrdenCompra.jsx")),
  RE_fc: lazyModule(() => import("@/features/re-factura/ReporteFactura.jsx")),
  tipo_unidad: lazyModule(() => import("@/features/tipo-unidad/TipoUnidad.jsx")),
  "tipo-costo-indirecto": lazyModule(() =>
    import("@/features/costos/tipo-costo-indirecto/TipoCostoIndirecto.jsx"),
  ),
  CategoriaEstado: lazyModule(() =>
    import("@/features/categoria-estado/CategoriaEstado.jsx"),
  ),
  rol: lazyModule(() => import("@/features/rol/Rol.jsx")),
};

export default moduleRegistry;
