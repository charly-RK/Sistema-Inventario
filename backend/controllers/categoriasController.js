const Category = require('../models/categoriasModel');

const createCategory = async (req, res) => {
  try {
    const categoria = await Category.createCategory(req.body);
    res.status(201).json({ success: true, categoria });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllCategories = async (req, res) => {
  try {
    const categorias = await Category.getAllCategories();
    res.json({ success: true, categorias });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const categoria = await Category.getCategoryById(req.params.id);
    if (!categoria) return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
    res.json({ success: true, categoria });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const categoria = await Category.updateCategory(req.params.id, req.body);
    res.json({ success: true, categoria });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const eliminado = await Category.removeCategory(req.params.id);
    if (!eliminado) return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
    res.json({ success: true, message: 'Categoría eliminada' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProductsByCategory = async (req, res) => {
  try {
    const productos = await Category.getProductsByCategory(req.params.id);
    res.json({ success: true, productos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getProductsByCategory
};
