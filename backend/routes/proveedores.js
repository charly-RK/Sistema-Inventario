const express = require('express');
const router = express.Router();
const ProveedoresController = require('../controllers/proveedoresController');

router.post('/', ProveedoresController.crearProveedor);        // Crear
router.get('/', ProveedoresController.listarProveedores);      // Listar todos
router.get('/:id', ProveedoresController.obtenerProveedor);    // Obtener uno
router.put('/:id', ProveedoresController.actualizarProveedor); // Actualizar
router.delete('/:id', ProveedoresController.eliminarProveedor);// Eliminar

module.exports = router;
