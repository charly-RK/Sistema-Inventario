const express = require('express');
const router = express.Router();
const historialController = require('../controllers/historialController');
const { verificarToken } = require('../middlewares/authMiddleware'); // Asumiendo que existe middleware de auth

// Obtener historial (protegido)
router.get('/', verificarToken, historialController.obtenerHistorial);

module.exports = router;
