// routes/comprasRoutes.js
const express = require('express');
const router = express.Router();
const comprasController = require('../controllers/comprasController');

router.post('/', comprasController.crearCompra);
router.get('/', comprasController.listarFacturas);
router.get('/:id/detalle', comprasController.detalleFactura);

module.exports = router;
