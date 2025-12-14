const {
  obtenerOCrearCarrito,
  agregarProducto,
  obtenerCarritoConProductos,
  eliminarProducto,
  vaciarCarrito
} = require('../models/carritoModel');

// Obtener carrito de un usuario
const obtener = async (req, res) => {
  try {
    const id_usuario = req.params.id_usuario;
    const items = await obtenerCarritoConProductos(id_usuario);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Agregar producto al carrito
const agregar = async (req, res) => {
  try {
    const { id_usuario, id_producto, cantidad, precio_unitario } = req.body;
    const carrito = await obtenerOCrearCarrito(id_usuario);
    await agregarProducto(carrito.id_carrito, id_producto, cantidad, precio_unitario);
    res.json({ success: true, message: 'Producto agregado al carrito' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Eliminar producto
const eliminar = async (req, res) => {
  try {
    const { id_carrito_detalle } = req.params;
    await eliminarProducto(id_carrito_detalle);
    res.json({ success: true, message: 'Producto eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Vaciar carrito
const vaciar = async (req, res) => {
  try {
    const { id_carrito } = req.params;
    await vaciarCarrito(id_carrito);
    res.json({ success: true, message: 'Carrito vaciado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  obtener,
  agregar,
  eliminar,
  vaciar
};
