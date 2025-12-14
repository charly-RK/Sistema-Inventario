const BodegasModel = require('../models/bodegasModel');

// Obtener todas las bodegas
const obtenerBodegas = async (req, res) => {
  try {
    const bodegas = await BodegasModel.obtenerBodegas();
    
    res.json({
      success: true,
      data: bodegas,
      total: bodegas.length
    });
  } catch (error) {
    console.error('Error en obtenerBodegas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener las bodegas',
      error: error.message
    });
  }
};

// Obtener bodega por ID
const obtenerBodegaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const bodega = await BodegasModel.obtenerBodegaPorId(parseInt(id));
    
    if (!bodega) {
      return res.status(404).json({
        success: false,
        message: 'Bodega no encontrada'
      });
    }

    res.json({
      success: true,
      data: bodega
    });
  } catch (error) {
    console.error('Error en obtenerBodegaPorId:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener la bodega',
      error: error.message
    });
  }
};

// Crear nueva bodega
const crearBodega = async (req, res) => {
  try {
    const { nombre, tipo, descripcion, capacidad_maxima } = req.body;

    // Validaciones básicas
    if (!nombre || !tipo) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y tipo son campos obligatorios'
      });
    }

    if (!['bodega', 'exhibicion', 'transito'].includes(tipo)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de bodega no válido. Debe ser: bodega, exhibicion o transito'
      });
    }

    const nuevaBodega = await BodegasModel.crearBodega({
      nombre,
      tipo,
      descripcion,
      capacidad_maxima: capacidad_maxima || null
    });

    res.status(201).json({
      success: true,
      message: 'Bodega creada exitosamente',
      data: nuevaBodega
    });
  } catch (error) {
    console.error('Error en crearBodega:', error);
    
    if (error.message.includes('Ya existe')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al crear la bodega',
      error: error.message
    });
  }
};

// Actualizar bodega
const actualizarBodega = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, tipo, descripcion, capacidad_maxima, estado } = req.body;

    const bodegaActualizada = await BodegasModel.actualizarBodega(parseInt(id), {
      nombre,
      tipo,
      descripcion,
      capacidad_maxima,
      estado
    });

    res.json({
      success: true,
      message: 'Bodega actualizada exitosamente',
      data: bodegaActualizada
    });
  } catch (error) {
    console.error('Error en actualizarBodega:', error);
    
    if (error.message.includes('no encontrada') || error.message.includes('Ya existe')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al actualizar la bodega',
      error: error.message
    });
  }
};

// Eliminar bodega
const eliminarBodega = async (req, res) => {
  try {
    const { id } = req.params;

    const resultado = await BodegasModel.eliminarBodega(parseInt(id));

    res.json({
      success: true,
      message: 'Bodega eliminada exitosamente',
      data: resultado
    });
  } catch (error) {
    console.error('Error en eliminarBodega:', error);
    
    if (error.message.includes('no encontrada') || error.message.includes('tiene productos')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al eliminar la bodega',
      error: error.message
    });
  }
};

// Obtener estadísticas de bodega
const obtenerEstadisticasBodega = async (req, res) => {
  try {
    const { id } = req.params;

    const estadisticas = await BodegasModel.obtenerEstadisticasBodega(parseInt(id));

    res.json({
      success: true,
      data: estadisticas
    });
  } catch (error) {
    console.error('Error en obtenerEstadisticasBodega:', error);
    
    if (error.message.includes('no encontrada')) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas de la bodega',
      error: error.message
    });
  }
};

// Obtener inventario de bodega
const obtenerInventarioBodega = async (req, res) => {
  try {
    const { id } = req.params;

    const inventario = await BodegasModel.obtenerInventarioBodega(parseInt(id));

    res.json({
      success: true,
      data: inventario,
      total: inventario.length
    });
  } catch (error) {
    console.error('Error en obtenerInventarioBodega:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el inventario de la bodega',
      error: error.message
    });
  }
};

module.exports = {
  obtenerBodegas,
  obtenerBodegaPorId,
  crearBodega,
  actualizarBodega,
  eliminarBodega,
  obtenerEstadisticasBodega,
  obtenerInventarioBodega
};