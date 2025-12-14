// routes/comprasRoutes.js
const express = require('express');
const router = express.Router();
const comprasController = require('../controllers/comprasController');

router.post('/', comprasController.crearCompra);
router.get('/', comprasController.listarFacturas);
router.get('/bodegas', comprasController.obtenerBodegas);
router.get('/precio-compra', comprasController.obtenerPrecioCompra);
router.get('/productos-proveedor', comprasController.obtenerProductosPorProveedor);
router.get('/estadisticas', comprasController.estadisticasCompras);
router.get('/:id/detalle', comprasController.detalleFactura);



router.put('/:id', comprasController.actualizarCompra);
router.post('/:id/devolucion', comprasController.devolverCompra);

module.exports = router;