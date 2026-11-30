import { secureStorage } from '../utils/storage';

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/historial`;

export interface MovimientoInventario {
    id_movimiento: number;
    fecha: string;
    tipo_movimiento: string;
    cantidad: number;
    saldo_anterior: number;
    saldo_actual: number;
    observaciones: string;
    id_factura_venta?: number;
    producto: string;
    marca: string;
    modelo: string;
    bodega: string;
    usuario: string;
}

export interface HistorialResponse {
    success: boolean;
    data: MovimientoInventario[];
    total: number;
    pagina: number;
    limite: number;
    message?: string;
}

export interface FiltrosHistorial {
    pagina?: number;
    limite?: number;
    filtro?: string;
    fechaInicio?: string;
    fechaFin?: string;
    tipo?: string;
}

export const obtenerHistorial = async (filtros: FiltrosHistorial = {}): Promise<HistorialResponse> => {
    const { pagina = 1, limite = 100, filtro = '', fechaInicio = '', fechaFin = '', tipo = '' } = filtros;
    try {
        const token = secureStorage.getItem("token");
        const queryParams = new URLSearchParams({
            pagina: pagina.toString(),
            limite: limite.toString(),
            filtro,
            ...(fechaInicio && { fechaInicio }),
            ...(fechaFin && { fechaFin }),
            ...(tipo && { tipo })
        });

        const res = await fetch(`${API_URL}?${queryParams}`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (!res.ok) {
            throw new Error("Error al obtener el historial");
        }

        return await res.json();
    } catch (error) {
        console.error("Error en obtenerHistorial:", error);
        return {
            success: false,
            data: [],
            total: 0,
            pagina,
            limite,
            message: "Error de conexión"
        };
    }
};
