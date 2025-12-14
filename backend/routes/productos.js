// routes/productos.js
const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productosController');

// Rutas principales de productos
router.post('/', ProductController.upload.array('imagenes', 5), ProductController.createProduct);
router.get('/', ProductController.getAllProducts);
router.get('/categorias', ProductController.getCategorias);
router.get('/proveedores', ProductController.getProveedores);
router.get('/bodegas', ProductController.getBodegas);
router.get('/stock-bajo', ProductController.getLowStockProducts);
router.get('/:id', ProductController.getProductById);
router.put('/:id', ProductController.upload.array('imagenes', 5), ProductController.updateProduct);
router.delete('/:id', ProductController.deleteProduct);
router.patch('/:id/stock', ProductController.adjustStock);

module.exports = router;