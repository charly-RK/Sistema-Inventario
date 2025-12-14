const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');

router.get('/buscar/:cedula_ruc', clienteController.buscarPorCedula); // Buscar por cédula/RUC
router.post('/', clienteController.crearCliente);                      // Crear
router.get('/', clienteController.listarClientes);                    // Listar todos
router.get('/:id', clienteController.obtenerCliente);                 // Obtener uno

module.exports = router;


