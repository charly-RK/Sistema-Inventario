const express = require('express');
const router = express.Router();
const controller = require('../controllers/devolucionController');

router.post('/', controller.registrarDevolucion);
router.get('/', controller.obtenerDevoluciones);
router.get('/:id', controller.obtenerDevolucionPorId);
router.put('/:id', controller.actualizarDevolucion);
router.delete('/:id', controller.eliminarDevolucion);

module.exports = router;
