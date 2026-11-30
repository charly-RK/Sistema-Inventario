import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/compras`;

export interface DetalleCompra {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  codigo_proveedor?: string; // Nuevo campo agregado
}

export interface Compra {
  id_proveedor: number;
  id_usuario: number;
  detalles: DetalleCompra[];
  numero_factura?: string;
  fecha_emision?: string;
  fecha_vencimiento?: string;
  id_bodega_destino?: number;
}

export interface FacturaCompra {
  id_factura_compra: number;
  id_proveedor: number;
  id_usuario: number;
  numero_factura?: string;
  fecha_emision?: string;
  fecha_vencimiento?: string;
  fecha: string;
  total: number;
  estado: 'pagada' | 'pendiente';
  proveedor: {
    id_proveedor: number;
    nombre: string;
    ruc: string;
    telefono?: string;
    correo?: string;
    tipo_proveedor: 'nacional' | 'importador' | 'internacional';
  };
  usuario: {
    id_usuario: number;
    nombre: string;
    correo: string;
  };
  detalles: Array<{
    id_detalle_compra: number;
    id_producto: number;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
    producto_nombre: string;
    producto_marca: string;
    producto_modelo: string;
    producto_descripcion?: string;
    codigo_proveedor?: string; // Nuevo campo agregado
  }>;
}

export interface DetalleFacturaCompleto {
  id_factura_compra: number;
  id_proveedor: number;
  id_usuario: number;
  numero_factura?: string;
  fecha_emision?: string;
  fecha_vencimiento?: string;
  fecha: string;
  total: number;
  estado: 'pagada' | 'pendiente';
  proveedor_nombre: string;
  proveedor_ruc: string;
  proveedor_telefono?: string;
  proveedor_correo?: string;
  proveedor_direccion?: string;
  usuario_nombre: string;
  usuario_correo: string;
  subtotal: number;
  detalles: Array<{
    id_detalle_compra: number;
    id_producto: number;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
    producto_nombre: string;
    producto_marca: string;
    producto_modelo: string;
    producto_descripcion?: string;
    producto_imagen?: string;
    codigo_proveedor?: string; // Nuevo campo agregado
  }>;
  movimientos: Array<{
    id_movimiento: number;
    id_producto: number;
    id_usuario: number;
    id_bodega: number;
    tipo_movimiento: string;
    cantidad: number;
    saldo_anterior: number;
    saldo_actual: number;
    fecha: string;
    observaciones: string;
    bodega_nombre?: string;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  total?: number;
}

export interface EstadisticasCompras {
  total_mes_actual: number;
  total_mes_anterior: number;
  cantidad_compras_mes: number;
  proveedores_principales: Array<{
    id_proveedor: number;
    nombre: string;
    total_compras: number;
  }>;
  productos_mas_comprados: Array<{
    id_producto: number;
    nombre: string;
    cantidad_comprada: number;
    total_invertido: number;
  }>;
}

export interface Bodega {
  id_bodega: number;
  nombre: string;
  tipo: string;
  descripcion?: string;
  capacidad_maxima?: number;
  estado: boolean;
}

export interface PrecioCompraProveedor {
  precio_compra: number;
  codigo_proveedor?: string;
}

export interface ProductoProveedor {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  codigo_proveedor?: string;
  precio_compra: number;
}

// Registrar una nueva compra
export const crearCompra = async (compra: Compra): Promise<ApiResponse<{
  id_factura_compra: number;
  total: number;
  id_bodega_destino?: number;
}>> => {
  try {
    const response = await axios.post<ApiResponse<{
      id_factura_compra: number;
      total: number;
      id_bodega_destino?: number;
    }>>(`${API_URL}/`, compra);
    return response.data;
  } catch (error: any) {
    console.error("Error al registrar compra:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al registrar la compra");
  }
};

// Listar todas las facturas de compra
export const obtenerFacturas = async (id_proveedor?: number): Promise<ApiResponse<FacturaCompra[]>> => {
  try {
    const params = id_proveedor ? { id_proveedor } : {};
    const response = await axios.get<ApiResponse<FacturaCompra[]>>(`${API_URL}/`, { params });
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener facturas:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al obtener las facturas");
  }
};

// Obtener detalle completo de una factura específica
export const obtenerDetalleFactura = async (id_factura_compra: number): Promise<ApiResponse<DetalleFacturaCompleto>> => {
  try {
    const response = await axios.get<ApiResponse<DetalleFacturaCompleto>>(`${API_URL}/${id_factura_compra}/detalle`);
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener detalle de factura:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al obtener el detalle de la factura");
  }
};

// Obtener estadísticas de compras
export const obtenerEstadisticasCompras = async (mes?: number, año?: number): Promise<ApiResponse<EstadisticasCompras>> => {
  try {
    const params: any = {};
    if (mes) params.mes = mes;
    if (año) params.año = año;

    const response = await axios.get<ApiResponse<EstadisticasCompras>>(`${API_URL}/estadisticas`, { params });
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener estadísticas:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al obtener las estadísticas");
  }
};

// Obtener facturas por proveedor
export const obtenerFacturasPorProveedor = async (id_proveedor: number): Promise<ApiResponse<FacturaCompra[]>> => {
  try {
    const response = await axios.get<ApiResponse<FacturaCompra[]>>(`${API_URL}/`, {
      params: { id_proveedor }
    });
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener facturas por proveedor:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al obtener las facturas del proveedor");
  }
};

// Obtener bodegas disponibles
export const obtenerBodegas = async (): Promise<ApiResponse<Bodega[]>> => {
  try {
    const response = await axios.get<ApiResponse<Bodega[]>>(`${API_URL}/bodegas`);
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener bodegas:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al obtener las bodegas");
  }
};

// Obtener precio de compra histórico de un proveedor para un producto
export const obtenerPrecioCompraProveedor = async (
  id_producto: number,
  id_proveedor: number
): Promise<ApiResponse<PrecioCompraProveedor | null>> => {
  try {
    const response = await axios.get<ApiResponse<PrecioCompraProveedor | null>>(
      `${API_URL}/precio-compra`,
      { params: { id_producto, id_proveedor } }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener precio de compra:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al obtener el precio de compra");
  }
};

// Obtener productos por proveedor con sus códigos
export const obtenerProductosPorProveedor = async (
  id_proveedor: number
): Promise<ApiResponse<ProductoProveedor[]>> => {
  try {
    const response = await axios.get<ApiResponse<ProductoProveedor[]>>(
      `${API_URL}/productos-proveedor`,
      { params: { id_proveedor } }
    );
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener productos por proveedor:", error.response?.data || error.message);
    throw new Error(error.response?.data?.error || "Error al obtener los productos del proveedor");
  }
};

// Función utilitaria para formatear fechas
export const formatearFecha = (fecha: string): string => {
  return new Date(fecha).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Calcular total de una compra antes de enviarla
export const calcularTotalCompra = (detalles: DetalleCompra[]): number => {
  return detalles.reduce((total, detalle) => {
    return total + (detalle.cantidad * detalle.precio_unitario);
  }, 0);
};

// Validar compra antes de enviar
export const validarCompra = (compra: Compra): { esValida: boolean; errores: string[] } => {
  const errores: string[] = [];

  if (!compra.id_proveedor) {
    errores.push('El proveedor es requerido');
  }

  if (!compra.id_usuario) {
    errores.push('El usuario es requerido');
  }

  if (!compra.detalles || compra.detalles.length === 0) {
    errores.push('La compra debe tener al menos un producto');
  } else {
    compra.detalles.forEach((detalle, index) => {
      if (!detalle.id_producto) {
        errores.push(`El producto en la posición ${index + 1} no tiene ID válido`);
      }
      if (!detalle.cantidad || detalle.cantidad <= 0) {
        errores.push(`La cantidad en la posición ${index + 1} debe ser mayor a 0`);
      }
      if (!detalle.precio_unitario || detalle.precio_unitario < 0) {
        errores.push(`El precio unitario en la posición ${index + 1} debe ser mayor o igual a 0`);
      }
    });
  }

  return {
    esValida: errores.length === 0,
    errores
  };
};

// Obtener bodega por defecto (bodega principal)
export const obtenerBodegaPrincipal = async (): Promise<Bodega | null> => {
  try {
    const response = await obtenerBodegas();
    if (response.success && response.data && response.data.length > 0) {
      // Buscar bodega principal o devolver la primera
      const bodegaPrincipal = response.data.find(b => b.tipo === 'bodega') || response.data[0];
      return bodegaPrincipal;
    }
    return null;
  } catch (error) {
    console.error("Error al obtener bodega principal:", error);
    return null;
  }
};

// Función para sugerir precio de compra basado en histórico
export const sugerirPrecioCompra = async (
  id_producto: number,
  id_proveedor: number
): Promise<{ precio: number | null; codigo_proveedor: string | null }> => {
  try {
    const response = await obtenerPrecioCompraProveedor(id_producto, id_proveedor);
    if (response.success && response.data) {
      return {
        precio: response.data.precio_compra || null,
        codigo_proveedor: response.data.codigo_proveedor || null
      };
    }
    return { precio: null, codigo_proveedor: null };
  } catch (error) {
    console.error("Error al sugerir precio de compra:", error);
    return { precio: null, codigo_proveedor: null };
  }
};

// Actualizar compra
export const actualizarCompra = async (id: number, datos: any): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.put<ApiResponse<any>>(`${API_URL}/${id}`, datos);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || "Error al actualizar la compra");
  }
};

// Devolver compra
export const devolverCompra = async (id: number, items: any[], motivo: string, idUsuario: number): Promise<ApiResponse<any>> => {
  try {
    const response = await axios.post<ApiResponse<any>>(`${API_URL}/${id}/devolucion`, { items, motivo, id_usuario: idUsuario });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.error || "Error al procesar la devolución");
  }
};