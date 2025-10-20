// controllers/comprasController.js
const comprasModel = require('../models/comprasModel');

// Crear factura de compra completa
const crearCompra = async (req, res) => {
  try {
    const { id_proveedor, id_usuario, detalles } = req.body;

    if (!id_proveedor || !id_usuario || !Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({ error: 'Datos incompletos o inválidos' });
    }

    const resultado = await comprasModel.registrarCompra(id_proveedor, id_usuario, detalles);
    res.status(201).json({ message: 'Compra registrada exitosamente', ...resultado });
  } catch (error) {
    console.error('Error en crearCompra:', error.message);
    res.status(500).json({ error: 'Error interno del servidor', detalle: error.message });
  }
};

// Listar facturas
const listarFacturas = async (req, res) => {
  try {
    const facturas = await comprasModel.obtenerFacturas();
    res.json(facturas);
  } catch (error) {
    console.error('Error en listarFacturas:', error);
    res.status(500).json({ error: 'Error al obtener facturas' });
  }
};

// Obtener detalle de una factura
const detalleFactura = async (req, res) => {
  try {
    const { id } = req.params;
    const detalle = await comprasModel.obtenerDetalleFactura(id);
    res.json(detalle);
  } catch (error) {
    console.error('Error en detalleFactura:', error);
    res.status(500).json({ error: 'Error al obtener detalles de la factura' });
  }
};

module.exports = {
  crearCompra,
  listarFacturas,
  detalleFactura,
};
