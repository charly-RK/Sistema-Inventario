import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/clientes`;

export interface Cliente {
  id_cliente?: number;
  nombres: string;
  apellidos?: string;
  cedula_ruc: string;
  direccion?: string;
  telefono?: string;
  correo?: string;
  tipo_cliente?: "persona" | "empresa";
  fecha_registro?: string;
}

// Buscar cliente por cédula o RUC
export const buscarClientePorCedula = async (cedula_ruc: string) => {
  try {
    const res = await axios.get(`${API_URL}/buscar/${cedula_ruc}`);
    return res.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      return null; // Cliente no encontrado
    }
    console.error("Error al buscar cliente:", error.response?.data || error.message);
    throw error;
  }
};

// Obtener todos los clientes
export const obtenerClientes = async () => {
  try {
    const res = await axios.get(API_URL);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener clientes:", error.response?.data || error.message);
    throw error;
  }
};

// Crear nuevo cliente
export const crearCliente = async (cliente: Cliente) => {
  try {
    const res = await axios.post(API_URL, cliente);
    return res.data;
  } catch (error: any) {
    console.error("Error al crear cliente:", error.response?.data || error.message);
    throw error;
  }
};


