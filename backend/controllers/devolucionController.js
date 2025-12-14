const devolucionModel = require('../models/devolucionModel');

const registrarDevolucion = async (req, res) => {
  try {
    const devolucion = await devolucionModel.registrarDevolucion(req.body);
    res.status(201).json({ message: 'Devolución registrada', devolucion });
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar devolución' });
  }
};

const obtenerDevoluciones = async (req, res) => {
  try {
    const data = await devolucionModel.obtenerDevoluciones();
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener devoluciones' });
  }
};

const obtenerDevolucionPorId = async (req, res) => {
  try {
    const data = await devolucionModel.obtenerDevolucionPorId(req.params.id);
    if (!data) return res.status(404).json({ message: 'No encontrada' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener devolución' });
  }
};

const actualizarDevolucion = async (req, res) => {
  try {
    const { estado } = req.body;
    const data = await devolucionModel.actualizarDevolucion(req.params.id, estado);
    res.json({ message: 'Devolución actualizada', data });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar devolución' });
  }
};

const eliminarDevolucion = async (req, res) => {
  try {
    await devolucionModel.eliminarDevolucion(req.params.id);
    res.json({ message: 'Devolución eliminada' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar devolución' });
  }
};

module.exports = {
  registrarDevolucion,
  obtenerDevoluciones,
  obtenerDevolucionPorId,
  actualizarDevolucion,
  eliminarDevolucion,
};
