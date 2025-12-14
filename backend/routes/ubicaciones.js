const express = require('express');
const router = express.Router();
const ubicacionesController = require('../controllers/ubicacionesController');
const { verificarToken } = require('../middlewares/authMiddleware');

// Aplicar autenticación a todas las rutas
router.use(verificarToken);

router.get('/resumen', ubicacionesController.obtenerResumenUbicaciones);
router.post('/mover-exhibicion', ubicacionesController.moverAExhibicion);
router.post('/mover-bodega', ubicacionesController.moverABodega);
router.get('/inventario', ubicacionesController.obtenerInventarioPorUbicacion);
router.post('/redistribuir', ubicacionesController.redistribuirStock); // ← NUEVA RUTA

module.exports = router;