const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/productosController');
const upload = require('../middlewares/upload');


router.post('/', upload.array('imagenes', 5), ProductController.createProduct);
/*router.post('/', ProductController.createProduct);*/
router.get('/', ProductController.getAllProducts);
router.get('/:id', ProductController.getProductById);
/*router.put('/:id', ProductController.updateProduct);*/
router.put('/:id', upload.array('imagenes', 5), ProductController.updateProduct);
router.delete('/:id', ProductController.deleteProduct);
router.patch('/:id/stock', ProductController.adjustStock);

module.exports = router;
