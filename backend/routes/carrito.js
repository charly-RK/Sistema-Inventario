const express = require('express');
const router = express.Router();
const CarritoController = require('../controllers/carritoController');

router.get('/:id_usuario', CarritoController.obtener);
router.post('/agregar', CarritoController.agregar);
router.delete('/eliminar/:id_carrito_detalle', CarritoController.eliminar);
router.delete('/vaciar/:id_carrito', CarritoController.vaciar);

module.exports = router;
