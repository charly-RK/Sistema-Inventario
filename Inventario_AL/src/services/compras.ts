import axios from "axios";

// URL base del backend
const API_URL = "http://localhost:5000/api/compras";

export interface DetalleCompra {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
}

export interface Compra {
  id_proveedor: number;
  id_usuario: number;
  detalles: DetalleCompra[];
}

// Registrar una nueva compra
export const crearCompra = async (compra: Compra) => {
  try {
    const response = await axios.post(`${API_URL}/`, compra);
    return response.data;
  } catch (error: any) {
    console.error("Error al registrar compra:", error.response?.data || error.message);
    throw error;
  }
};

// Listar todas las facturas de compra
export const obtenerFacturas = async () => {
  try {
    const response = await axios.get(`${API_URL}/`);
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener facturas:", error.response?.data || error.message);
    throw error;
  }
};

// Obtener detalle de una factura específica
export const obtenerDetalleFactura = async (id_factura_compra: number) => {
  try {
    const response = await axios.get(`${API_URL}/${id_factura_compra}/detalle`);
    return response.data;
  } catch (error: any) {
    console.error("Error al obtener detalle de factura:", error.response?.data || error.message);
    throw error;
  }
};
