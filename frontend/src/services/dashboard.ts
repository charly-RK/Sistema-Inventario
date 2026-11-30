import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/dashboard`;

export interface EstadisticasDashboard {
  totalProductos: number;
  stockBajo: number;
  ventasMes: {
    total: number;
    transacciones: number;
    cambio: string;
  };
  productosVendidos: Array<{
    nombre: string;
    cantidad_vendida: number;
    precio_promedio: number;
  }>;
  alertasStock: Array<{
    nombre: string;
    cantidad_disponible: number;
    stock_minimo: number;
    categoria: string;
  }>;
  actividadReciente: Array<{
    tipo: string;
    fecha: string;
    descripcion: string;
    total?: number;
  }>;
  ventasPorMes: Array<{
    mes: string;
    mes_num: string;
    pedidos: number;
    ventas: number;
  }>;
  inventarioPorUbicacion: Array<{
    ubicacion: string;
    total: number;
    cantidad_total: number;
  }>;
  inventarioPorCategoria: Array<{
    categoria: string;
    total_productos: number;
    cantidad_total: number;
    valor_total: number;
  }>;
}

export const obtenerEstadisticas = async (): Promise<EstadisticasDashboard> => {
  try {
    const res = await axios.get(`${API_URL}/estadisticas`);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener estadísticas:", error.response?.data || error.message);
    throw error;
  }
};


