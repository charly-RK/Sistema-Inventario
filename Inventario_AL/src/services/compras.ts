import axios from "axios";

const API_URL = "http://localhost:5000/api/compras"; 

// Crear una nueva compra
export const crearCompra = async (compraData) => {
  try {
    // compraData debe tener: { id_proveedor, id_usuario, detalles: [{id_producto, cantidad, precio_unitario}, ...] }
    const res = await axios.post(API_URL, compraData);
    return res.data; // { message, id_factura_compra, total }
  } catch (error) {
    console.error("Error creando compra:", error.response?.data || error.message);
    throw error;
  }
};

// Listar todas las facturas
export const listarFacturas = async () => {
  try {
    const res = await axios.get(API_URL);
    return res.data; // Array de facturas
  } catch (error) {
    console.error("Error listando facturas:", error.response?.data || error.message);
    throw error;
  }
};

// Obtener detalles de una factura específica
export const detalleFactura = async (id_factura_compra) => {
  try {
    const res = await axios.get(`${API_URL}/${id_factura_compra}/detalle`);
    return res.data; 
  } catch (error) {
    console.error("Error obteniendo detalle de factura:", error.response?.data || error.message);
    throw error;
  }
};
