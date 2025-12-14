const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/categoriasController');

router.post('/', CategoryController.createCategory);
router.get('/', CategoryController.getAllCategories);
router.get('/:id', CategoryController.getCategoryById);
router.put('/:id', CategoryController.updateCategory);
router.delete('/:id', CategoryController.deleteCategory);

router.get('/:id/productos', CategoryController.getProductsByCategory);



module.exports = router;
