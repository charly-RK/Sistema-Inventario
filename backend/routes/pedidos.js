const express = require('express');
const router = express.Router();
const PedidoController = require('../controllers/pedidosController');

router.post('/crear', PedidoController.crear);
router.get('/usuario/:id_usuario', PedidoController.listar);
router.get('/detalle/:id_pedido', PedidoController.detalle);

module.exports = router;
