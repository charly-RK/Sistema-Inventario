
const Product = require('../models/productosModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
/*const HOST = process.env.HOST || "http://localhost:5000"; */

// Configurar Multer para guardar imágenes en /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });



// Crear producto
const createProduct = async (req, res) => {
  try {
    const { nombre, marca, modelo, precio, descripcion, estado, cantidad_disponible, id_categoria } = req.body;

    // Construir URLs de las imágenes si hay archivos subidos
    const imagenes = req.files?.map((file, index) => `/uploads/${file.filename}`) || [];
    /*const imagenes = req.files?.map((file, index) => `${HOST}/uploads/${file.filename}`) || [];*/

    const producto = await Product.createProduct({
      nombre,
      marca,
      modelo,
      precio,
      descripcion,
      estado,
      cantidad_disponible,
      id_categoria,
      imagenes
    });

    res.status(201).json({ success: true, producto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener todos los productos
const getAllProducts = async (req, res) => {
  try {
    const productos = await Product.getAll();
    res.json({ success: true, productos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener producto por ID
const getProductById = async (req, res) => {
  try {
    const producto = await Product.getById(req.params.id);
    if (!producto) return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    res.json({ success: true, producto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Actualizar producto
const updateProduct = async (req, res) => {
  try {
    const imagenes = req.files?.map(file => `/uploads/${file.filename}`) || [];

    const producto = await Product.update(req.params.id, req.body, imagenes);

    res.json({ success: true, producto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// Eliminar producto
const deleteProduct = async (req, res) => {
  try {
    const eliminado = await Product.remove(req.params.id);
    if (!eliminado) return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    res.json({ success: true, message: 'Producto eliminado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Ajustar stock
const adjustStock = async (req, res) => {
  try {
    const producto = await Product.adjustStock(req.params.id, req.body.delta);
    res.json({ success: true, producto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Exportar todas las funciones y Multer
module.exports = {
  upload,
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock
};

/*
const createProduct = async (req, res) => {
  try {
    const producto = await Product.createProduct(req.body);
    res.status(201).json({ success: true, producto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
*/

