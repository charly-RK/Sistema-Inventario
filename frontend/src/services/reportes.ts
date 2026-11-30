import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/reportes`;

export interface ReporteVentas {
  ventas: Array<{
    id_factura_venta: number;
    fecha_emision: string;
    total: number;
    estado: string;
    metodo_pago: string;
    cliente_nombre: string;
    cliente_cedula: string;
    vendedor: string;
    cantidad_productos: number;
  }>;
  totales: {
    total_ventas: number;
    total_monto: number;
  };
}

export interface ReporteStockBajo {
  productos: Array<{
    id_producto: number;
    nombre: string;
    marca: string;
    modelo: string;
    cantidad_disponible: number;
    stock_minimo: number;
    precio: number;
    ubicacion: string;
    categoria: string;
    porcentaje_stock: number;
    criticidad: string;
  }>;
  total: number;
}

export interface ReporteMovimientos {
  movimientos: Array<{
    id_movimiento: number;
    fecha: string;
    tipo_movimiento: string;
    cantidad: number;
    observaciones: string;
    producto: string;
    marca: string;
    modelo: string;
    usuario: string;
  }>;
  resumen: Array<{
    tipo_movimiento: string;
    cantidad: number;
    total_cantidad: number;
  }>;
}

export const obtenerReporteVentas = async (fechaDesde?: string, fechaHasta?: string): Promise<ReporteVentas> => {
  try {
    const params = new URLSearchParams();
    if (fechaDesde) params.append('fechaDesde', fechaDesde);
    if (fechaHasta) params.append('fechaHasta', fechaHasta);
    
    const res = await axios.get(`${API_URL}/ventas?${params.toString()}`);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener reporte de ventas:", error.response?.data || error.message);
    throw error;
  }
};

export const obtenerReporteStockBajo = async (): Promise<ReporteStockBajo> => {
  try {
    const res = await axios.get(`${API_URL}/stock-bajo`);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener reporte de stock bajo:", error.response?.data || error.message);
    throw error;
  }
};

export const obtenerReporteMovimientos = async (
  fechaDesde?: string, 
  fechaHasta?: string, 
  tipoMovimiento?: string
): Promise<ReporteMovimientos> => {
  try {
    const params = new URLSearchParams();
    if (fechaDesde) params.append('fechaDesde', fechaDesde);
    if (fechaHasta) params.append('fechaHasta', fechaHasta);
    if (tipoMovimiento) params.append('tipoMovimiento', tipoMovimiento);
    
    const res = await axios.get(`${API_URL}/movimientos?${params.toString()}`);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener reporte de movimientos:", error.response?.data || error.message);
    throw error;
  }
};


