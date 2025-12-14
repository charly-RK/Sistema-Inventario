import axios from "axios";

const API_URL = "http://localhost:4000/api/devoluciones";

export interface Devolucion {
  tipo_devolucion: "cliente" | "proveedor";
  id_factura_venta?: number;
  id_factura_compra?: number;
  id_producto: number;
  id_usuario: number;
  cantidad: number;
  motivo?: string;
  estado?: "pendiente" | "procesada" | "rechazada";
  fecha?: string;
}

// Obtener todas las devoluciones
export const obtenerDevoluciones = async () => {
  try {
    const res = await axios.get(API_URL);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener devoluciones:", error.response?.data || error.message);
    throw error;
  }
};

// Obtener una devolución por ID
export const obtenerDevolucionPorId = async (id: number) => {
  try {
    const res = await axios.get(`${API_URL}/${id}`);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener devolución:", error.response?.data || error.message);
    throw error;
  }
};

// Crear una nueva devolución
export const crearDevolucion = async (devolucionData: Devolucion) => {
  try {
    const res = await axios.post(API_URL, devolucionData);
    return res.data;
  } catch (error: any) {
    console.error("Error al registrar devolución:", error.response?.data || error.message);
    throw error;
  }
};

// Actualizar una devolución
export const actualizarDevolucion = async (id: number, devolucionData: Partial<Devolucion>) => {
  try {
    const res = await axios.put(`${API_URL}/${id}`, devolucionData);
    return res.data;
  } catch (error: any) {
    console.error("Error al actualizar devolución:", error.response?.data || error.message);
    throw error;
  }
};

// Eliminar una devolución
export const eliminarDevolucion = async (id: number) => {
  try {
    const res = await axios.delete(`${API_URL}/${id}`);
    return res.data;
  } catch (error: any) {
    console.error("Error al eliminar devolución:", error.response?.data || error.message);
    throw error;
  }
};
