// controllers/productosController.js
const Product = require('../models/productosModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configurar Multer para guardar imágenes en /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB límite
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen'), false);
    }
  }
});

// Crear producto
const createProduct = async (req, res) => {
  try {
    const { 
      nombre, 
      marca, 
      modelo, 
      precio, 
      descripcion, 
      cantidad_disponible, 
      stock_minimo,
      id_categoria,
      id_proveedor,
      codigo_proveedor,
      precio_compra
    } = req.body;

    const imagenes = req.files?.map((file, index) => `/uploads/${file.filename}`) || [];

    const producto = await Product.createProduct({
      nombre,
      marca,
      modelo,
      precio: parseFloat(precio),
      descripcion,
      cantidad_disponible: parseInt(cantidad_disponible) || 0,
      stock_minimo: parseInt(stock_minimo) || 10,
      id_categoria: id_categoria ? parseInt(id_categoria) : null,
      id_proveedor: id_proveedor ? parseInt(id_proveedor) : null,
      codigo_proveedor,
      precio_compra: precio_compra ? parseFloat(precio_compra) : null,
      imagenes
    });

    res.status(201).json({ success: true, producto });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener todos los productos
const getAllProducts = async (req, res) => {
  try {
    const productos = await Product.getAll();
    res.json({ success: true, productos });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener producto por ID
const getProductById = async (req, res) => {
  try {
    const producto = await Product.getById(req.params.id);
    if (!producto) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }
    res.json({ success: true, producto });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Actualizar producto
const updateProduct = async (req, res) => {
  try {
    const nuevasImagenes = req.files?.map(file => `/uploads/${file.filename}`) || [];
    const eliminarImagenesIds = req.body.eliminarImagenesIds
      ? Array.isArray(req.body.eliminarImagenesIds)
        ? req.body.eliminarImagenesIds
        : [req.body.eliminarImagenesIds]
      : [];

    // Parsear campos numéricos
    const camposActualizados = { ...req.body };
    if (camposActualizados.precio) camposActualizados.precio = parseFloat(camposActualizados.precio);
    if (camposActualizados.stock_minimo) camposActualizados.stock_minimo = parseInt(camposActualizados.stock_minimo);
    if (camposActualizados.cantidad_disponible) camposActualizados.cantidad_disponible = parseInt(camposActualizados.cantidad_disponible);
    if (camposActualizados.id_categoria) camposActualizados.id_categoria = parseInt(camposActualizados.id_categoria);
    if (camposActualizados.id_proveedor) camposActualizados.id_proveedor = parseInt(camposActualizados.id_proveedor);
    if (camposActualizados.precio_compra) camposActualizados.precio_compra = parseFloat(camposActualizados.precio_compra);

    const producto = await Product.update(req.params.id, camposActualizados, nuevasImagenes, eliminarImagenesIds);

    res.json({ success: true, producto });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Eliminar producto
const deleteProduct = async (req, res) => {
  try {
    const eliminado = await Product.remove(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado' });
    }
    res.json({ success: true, message: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Ajustar stock
const adjustStock = async (req, res) => {
  try {
    const { delta, id_usuario, id_bodega, observaciones } = req.body;

    const producto = await Product.adjustStock(
      req.params.id, 
      parseInt(delta), 
      id_usuario, 
      id_bodega ? parseInt(id_bodega) : null, 
      observaciones
    );

    res.json({ success: true, producto });
  } catch (error) {
    console.error('Error al ajustar stock:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener productos con stock bajo
const getLowStockProducts = async (req, res) => {
  try {
    const umbral = req.query.umbral ? parseInt(req.query.umbral) : null;
    const productos = await Product.getLowStockProducts(umbral);
    res.json({ success: true, productos });
  } catch (error) {
    console.error('Error al obtener productos con stock bajo:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener categorías
const getCategorias = async (req, res) => {
  try {
    const categorias = await Product.getCategorias();
    res.json({ success: true, categorias });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener proveedores
const getProveedores = async (req, res) => {
  try {
    const proveedores = await Product.getProveedores();
    res.json({ success: true, proveedores });
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Obtener bodegas
const getBodegas = async (req, res) => {
  try {
    const bodegas = await Product.getBodegas();
    res.json({ success: true, bodegas });
  } catch (error) {
    console.error('Error al obtener bodegas:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  upload,
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  adjustStock,
  getLowStockProducts,
  getCategorias,
  getProveedores,
  getBodegas
}; 