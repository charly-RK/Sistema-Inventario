const ProveedoresModel = require('../models/proveedoresModel');

const crearProveedor = async (req, res) => {
  try {
    const nuevo = await ProveedoresModel.createProveedor(req.body);
    res.status(201).json({ ok: true, proveedor: nuevo });
  } catch (error) {
    console.error('Error al crear proveedor:', error);
    res.status(500).json({ ok: false, message: 'Error al crear proveedor' });
  }
};

// Listar todos
const listarProveedores = async (req, res) => {
  try {
    const proveedores = await ProveedoresModel.getProveedores();
    res.json({ ok: true, proveedores });
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ ok: false, message: 'Error al obtener proveedores' });
  }
};

// Obtener uno por ID
const obtenerProveedor = async (req, res) => {
  try {
    const proveedor = await ProveedoresModel.getProveedorById(req.params.id);
    if (!proveedor) return res.status(404).json({ ok: false, message: 'Proveedor no encontrado' });
    res.json({ ok: true, proveedor });
  } catch (error) {
    console.error('Error al obtener proveedor:', error);
    res.status(500).json({ ok: false, message: 'Error al obtener proveedor' });
  }
};

// Actualizar proveedor
const actualizarProveedor = async (req, res) => {
  try {
    const actualizado = await ProveedoresModel.updateProveedor(req.params.id, req.body);
    if (!actualizado) return res.status(404).json({ ok: false, message: 'Proveedor no encontrado' });
    res.json({ ok: true, proveedor: actualizado });
  } catch (error) {
    console.error('Error al actualizar proveedor:', error);
    res.status(500).json({ ok: false, message: 'Error al actualizar proveedor' });
  }
};

// Eliminar proveedor
const eliminarProveedor = async (req, res) => {
  try {
    const eliminado = await ProveedoresModel.deleteProveedor(req.params.id);
    if (!eliminado) return res.status(404).json({ ok: false, message: 'Proveedor no encontrado' });
    res.json({ ok: true, message: 'Proveedor eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar proveedor:', error);
    res.status(500).json({ ok: false, message: 'Error al eliminar proveedor' });
  }
};

module.exports = {
  crearProveedor,
  listarProveedores,
  obtenerProveedor,
  actualizarProveedor,
  eliminarProveedor,
};
