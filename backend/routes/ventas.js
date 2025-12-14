const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventasController');

// Middleware de validación 
const validarVenta = (req, res, next) => {
  // Aquí puedes agregar validaciones específicas si es necesario
  next();
};


router.post('/', validarVenta, ventasController.crearVenta);
router.post('/vincular-usuario', ventasController.vincularUsuarioACliente);
router.get('/estadisticas', ventasController.estadisticasVentas);
router.get('/credito-pendientes', ventasController.ventasCreditoPendientes);
router.get('/buscar-cliente', ventasController.buscarCliente);
router.get('/calcular-descuento', ventasController.calcularDescuento);

// Rutas por cliente
router.get('/cliente/:id_cliente', ventasController.ventasPorCliente);

// RUTAS GENÉRICAS DESPUÉS (/:id debe ser la última)
router.get('/', ventasController.listarVentas);
router.get('/:id', ventasController.detalleVenta);
router.put('/:id/anular', ventasController.anularVenta);
router.put('/:id', ventasController.actualizarVenta);
router.post('/:id/devolucion', ventasController.devolverVenta);

module.exports = router;