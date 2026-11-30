import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/proveedores`; 


// Obtener todos los proveedores
export const getProveedores = async (): Promise<any> => {
  try {
    const res = await axios.get(API_URL);
    return res.data;
  } catch (error) {
    console.error("Error obteniendo proveedores:", error);
    throw error;
  }
};

// Obtener proveedor por ID
export const getProveedorById = async (id) => {
  try {
    const res = await axios.get(`${API_URL}/${id}`);
    return res.data;
  } catch (error) {
    console.error(`Error obteniendo proveedor ${id}:`, error);
    throw error;
  }
};

// Crear proveedor
export const crearProveedor = async (proveedor) => {
  try {
    const res = await axios.post(API_URL, proveedor);
    return res.data;
  } catch (error) {
    console.error("Error creando proveedor:", error);
    throw error;
  }
};

// Actualizar proveedor
export const actualizarProveedor = async (id, proveedor) => {
  try {
    const res = await axios.put(`${API_URL}/${id}`, proveedor);
    return res.data; 
  } catch (error) {
    console.error(`Error actualizando proveedor ${id}:`, error);
    throw error;
  }
};

// Eliminar proveedor
export const eliminarProveedor = async (id) => {
  try {
    const res = await axios.delete(`${API_URL}/${id}`);
    return res.data;
  } catch (error) {
    console.error(`Error eliminando proveedor ${id}:`, error);
    throw error;
  }
};
