const express = require('express');
const router = express.Router();
const bodegasController = require('../controllers/bodegasController');


// GET /api/bodegas - Obtener todas las bodegas
router.get('/', bodegasController.obtenerBodegas);

// GET /api/bodegas/:id - Obtener bodega por ID
router.get('/:id', bodegasController.obtenerBodegaPorId);

// POST /api/bodegas - Crear nueva bodega
router.post('/', bodegasController.crearBodega);

// PUT /api/bodegas/:id - Actualizar bodega
router.put('/:id', bodegasController.actualizarBodega);

// DELETE /api/bodegas/:id - Eliminar bodega
router.delete('/:id', bodegasController.eliminarBodega);

// GET /api/bodegas/:id/estadisticas - Obtener estadísticas de bodega
router.get('/:id/estadisticas', bodegasController.obtenerEstadisticasBodega);

// GET /api/bodegas/:id/inventario - Obtener inventario de bodega
router.get('/:id/inventario', bodegasController.obtenerInventarioBodega);

module.exports = router;