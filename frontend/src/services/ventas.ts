import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/ventas`;

// Interfaces actualizadas
export interface DetalleVenta {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  id_bodega: number;
}

export interface ClienteData {
  cedula_ruc: string;
  nombres: string;
  apellidos?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  tipo_cliente?: "persona" | "empresa";
  id_usuario?: number; // Solo para empleados
}

export interface CreditoVenta {
  numero_cuotas: number;
  fecha_vencimiento: string;
}

export interface VentaRequest {
  clienteData: ClienteData;
  id_usuario_vendedor: number;
  detalles: DetalleVenta[];
  metodo_pago: "efectivo" | "transferencia" | "tarjeta" | "mixto" | "credito";
  observaciones?: string;
  credito?: CreditoVenta;
}

export interface VentaResponse {
  id_factura_venta: number;
  total: number;
  total_sin_descuento: number;
  numero_factura: string;
  metodo_pago: string;
  cliente: {
    id_cliente: number;
    cedula_ruc: string;
    nombres: string;
    apellidos?: string;
    telefono?: string;
    correo?: string;
    direccion?: string;
    tipo_cliente: string;
    id_usuario?: number;
    fecha_registro: string;
  };
  es_empleado: boolean;
  es_usuario: boolean;
  rol?: string;
  descuento?: {
    porcentaje: number;
    porcentaje_texto: string;
    monto: number;
    total: number;
    total_sin_descuento: number;
    aplicado: boolean;
  };
  detalles: Array<{
    id_producto: number;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
  }>;
}

export interface ClienteBusquedaResponse {
  encontrado: boolean;
  tipo: 'usuario' | 'cliente' | 'nuevo';
  es_empleado: boolean;
  id_usuario?: number;
  id_cliente?: number;
  rol?: string;
  datos_usuario?: {
    id_usuario: number;
    nombre: string;
    correo: string;
    telefono?: string;
    direccion?: string;
    rol: string;
    cedula_ruc: string;
  };
  datos_cliente?: {
    id_cliente: number;
    cedula_ruc: string;
    nombres: string;
    apellidos?: string;
    telefono?: string;
    correo?: string;
    direccion?: string;
    tipo_cliente: string;
    id_usuario?: number;
  };
  mensaje: string;
  descuento_info?: DescuentoInfo;
}

export interface ClienteInfo {
  id_cliente: number;
  cedula_ruc: string;
  nombres: string;
  apellidos?: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  tipo_cliente: string;
  es_empleado: boolean;
  rol?: string;
  id_usuario?: number;
  usuario_nombre?: string;
}

export interface VentaListada {
  id_factura_venta: number;
  id_cliente: number;
  id_usuario: number;
  numero_factura: string;
  fecha_emision: string;
  metodo_pago: string;
  total: number;
  estado: string;
  observaciones?: string;
  cliente: {
    id_cliente: number;
    nombres: string;
    apellidos?: string;
    cedula_ruc: string;
    telefono?: string;
    correo?: string;
    tipo_cliente: string;
    es_empleado: boolean;
    es_usuario?: boolean;
    rol?: string;
  };
  vendedor: {
    id_usuario: number;
    nombre: string;
    correo: string;
  };
  detalles: Array<{
    id_detalle_venta: number;
    id_producto: number;
    cantidad: number;
    precio_unitario: number;
    subtotal: number;
    producto_nombre: string;
    producto_marca: string;
    producto_modelo: string;
  }>;
}

export interface DescuentoInfo {
  porcentaje: number;
  porcentaje_texto: string;
  monto: number;
  total: number;
  total_sin_descuento: number;
  aplicado: boolean;
}

export interface EstadisticasVentas {
  total_ventas: number;
  ventas_hoy: number;
  ventas_mes: number;
  total_recaudado: number;
  metodo_pago: {
    efectivo: number;
    tarjeta: number;
    transferencia: number;
    credito: number;
  };
  estado_ventas: {
    emitidas: number;
    anuladas: number;
    pagadas: number;
  };
  ventas_empleados: number;
  descuentos_aplicados: number;
}

export interface VincularUsuarioRequest {
  id_usuario: number;
  datosCliente: ClienteData;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  detalle?: string;
}

// Configuración de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("Error en la petición:", error);
    return Promise.reject(error);
  }
);

// Servicios
export const ventasService = {
  // Crear nueva venta
  async crearVenta(ventaData: VentaRequest): Promise<ApiResponse<VentaResponse>> {
    try {
      const response = await api.post<ApiResponse<VentaResponse>>("/", ventaData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al crear la venta");
    }
  },

  // Buscar cliente/empleado por cédula/RUC - ACTUALIZADO
  async buscarCliente(cedulaRuc: string): Promise<ApiResponse<ClienteBusquedaResponse>> {
    try {
      const response = await api.get<ApiResponse<ClienteBusquedaResponse>>("/buscar-cliente", {
        params: { cedula_ruc: cedulaRuc }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al buscar cliente");
    }
  },

  // Obtener todas las ventas con filtros opcionales
  async obtenerVentas(filtros?: {
    id_cliente?: number;
    fecha_inicio?: string;
    fecha_fin?: string;
    metodo_pago?: string;
    estado?: string;
  }): Promise<ApiResponse<VentaListada[]>> {
    try {
      const response = await api.get<ApiResponse<VentaListada[]>>("/", {
        params: filtros
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al obtener ventas");
    }
  },

  // Obtener detalle de una venta específica
  async obtenerDetalleVenta(id: number): Promise<ApiResponse<any>> {
    try {
      const response = await api.get<ApiResponse<any>>(`/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al obtener detalle de venta");
    }
  },

  // Anular una venta
  async anularVenta(id: number, idUsuario: number, motivo: string): Promise<ApiResponse<{ id_venta: number }>> {
    try {
      const response = await api.put<ApiResponse<{ id_venta: number }>>(
        `/${id}/anular`,
        { id_usuario: idUsuario, motivo }
      );
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al anular la venta");
    }
  },

  // Obtener ventas por cliente
  async obtenerVentasPorCliente(idCliente: number): Promise<ApiResponse<VentaListada[]>> {
    try {
      const response = await api.get<ApiResponse<VentaListada[]>>(`/cliente/${idCliente}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al obtener ventas del cliente");
    }
  },

  // Calcular descuento
  async calcularDescuento(rol: string, total: number): Promise<ApiResponse<DescuentoInfo>> {
    try {
      const response = await api.get<ApiResponse<DescuentoInfo>>("/calcular-descuento", {
        params: { rol, total }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al calcular descuento");
    }
  },

  // Vincular usuario a cliente
  async vincularUsuarioACliente(request: VincularUsuarioRequest): Promise<ApiResponse<{ id_cliente: number }>> {
    try {
      const response = await api.post<ApiResponse<{ id_cliente: number }>>("/vincular-usuario", request);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al vincular usuario a cliente");
    }
  },

  // Obtener estadísticas de ventas
  async obtenerEstadisticas(periodo?: string): Promise<ApiResponse<EstadisticasVentas>> {
    try {
      const response = await api.get<ApiResponse<EstadisticasVentas>>("/estadisticas", {
        params: { periodo }
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al obtener estadísticas");
    }
  },

  // Obtener ventas a crédito pendientes
  async obtenerVentasCreditoPendientes(): Promise<ApiResponse<VentaListada[]>> {
    try {
      const response = await api.get<ApiResponse<VentaListada[]>>("/credito-pendientes");
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al obtener ventas a crédito pendientes");
    }
  },

  // Actualizar venta
  async actualizarVenta(id: number, datos: any): Promise<ApiResponse<any>> {
    try {
      const response = await api.put<ApiResponse<any>>(`/${id}`, datos);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al actualizar la venta");
    }
  },

  // Devolver venta
  async devolverVenta(id: number, items: any[], motivo: string, idUsuario: number): Promise<ApiResponse<any>> {
    try {
      const response = await api.post<ApiResponse<any>>(`/${id}/devolucion`, { items, motivo, id_usuario: idUsuario });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || "Error al procesar la devolución");
    }
  }
};

export default ventasService;