const pool = require('../config/db');

// Obtener o crear carrito del usuario
const obtenerOCrearCarrito = async (id_usuario) => {
  const existe = await pool.query(
    'SELECT * FROM carrito WHERE id_usuario = $1 ORDER BY fecha_creacion DESC LIMIT 1',
    [id_usuario]
  );

  if (existe.rows.length > 0) return existe.rows[0];

  const nuevo = await pool.query(
    'INSERT INTO carrito (id_usuario) VALUES ($1) RETURNING *',
    [id_usuario]
  );

  return nuevo.rows[0];
};

// Agregar producto al carrito
const agregarProducto = async (id_carrito, id_producto, cantidad, precio_unitario) => {
  const existente = await pool.query(
    'SELECT * FROM carrito_detalle WHERE id_carrito = $1 AND id_producto = $2',
    [id_carrito, id_producto]
  );

  if (existente.rows.length > 0) {
    const nuevaCantidad = existente.rows[0].cantidad + cantidad;
    await pool.query(
      'UPDATE carrito_detalle SET cantidad = $1 WHERE id_carrito_detalle = $2',
      [nuevaCantidad, existente.rows[0].id_carrito_detalle]
    );
  } else {
    await pool.query(
      'INSERT INTO carrito_detalle (id_carrito, id_producto, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)',
      [id_carrito, id_producto, cantidad, precio_unitario]
    );
  }
};

// Obtener carrito con productos
const obtenerCarritoConProductos = async (id_usuario) => {
  const carrito = await pool.query(
    `SELECT c.id_carrito, cd.id_carrito_detalle, p.nombre, cd.cantidad, cd.precio_unitario,
            (cd.cantidad * cd.precio_unitario) AS subtotal
     FROM carrito c
     JOIN carrito_detalle cd ON c.id_carrito = cd.id_carrito
     JOIN productos p ON cd.id_producto = p.id_producto
     WHERE c.id_usuario = $1`,
    [id_usuario]
  );
  return carrito.rows;
};

// Eliminar un producto del carrito
const eliminarProducto = async (id_carrito_detalle) => {
  const res = await pool.query('DELETE FROM carrito_detalle WHERE id_carrito_detalle = $1', [id_carrito_detalle]);
  return res.rowCount > 0;
};

// Vaciar el carrito
const vaciarCarrito = async (id_carrito) => {
  const res = await pool.query('DELETE FROM carrito_detalle WHERE id_carrito = $1', [id_carrito]);
  return res.rowCount > 0;
};

module.exports = {
  obtenerOCrearCarrito,
  agregarProducto,
  obtenerCarritoConProductos,
  eliminarProducto,
  vaciarCarrito
};
