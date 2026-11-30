import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/inventario`;

export interface DatosInventario {
  resumen: {
    totalProductos: number;
    valorTotal: number;
    enExhibicion: {
      total: number;
      cantidad: number;
    };
    stockBajo: number;
  };
  porCategoria: Array<{
    categoria: string;
    total_productos: number;
    cantidad_total: number;
    valor_total: number;
    exhibicion: number;
    bodega: number;
    stock_bajo: number;
  }>;
  porUbicacion: Array<{
    ubicacion: string;
    total: number;
    cantidad_total: number;
  }>;
  alertasStock: Array<{
    producto: string;
    actual: number;
    minimo: number;
    categoria: string;
    criticidad: string;
  }>;
}

export const obtenerDatosInventario = async (): Promise<DatosInventario> => {
  try {
    const res = await axios.get(`${API_URL}/datos`);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener datos de inventario:", error.response?.data || error.message);
    throw error;
  }
};


