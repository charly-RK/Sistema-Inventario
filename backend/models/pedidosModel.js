const pool = require('../config/db');

// Crear un pedido a partir del carrito del usuario
const crearPedidoDesdeCarrito = async (id_usuario, metodo_pago) => {
  try {
    // Obtener carrito activo
    const carrito = await pool.query(
      'SELECT * FROM carrito WHERE id_usuario = $1 ORDER BY fecha_creacion DESC LIMIT 1',
      [id_usuario]
    );

    if (carrito.rows.length === 0) throw new Error('No hay carrito para este usuario');
    const id_carrito = carrito.rows[0].id_carrito;

    // Obtener productos del carrito
    const items = await pool.query(
      `SELECT cd.*, p.nombre 
       FROM carrito_detalle cd
       JOIN productos p ON cd.id_producto = p.id_producto
       WHERE cd.id_carrito = $1`,
      [id_carrito]
    );

    if (items.rows.length === 0) throw new Error('El carrito está vacío');

    // Calcular total del pedido
    const total = items.rows.reduce(
      (sum, item) => sum + item.cantidad * item.precio_unitario,
      0
    );

    // Crear el pedido
    const pedido = await pool.query(
      'INSERT INTO pedidos (id_usuario, total, metodo_pago) VALUES ($1, $2, $3) RETURNING *',
      [id_usuario, total, metodo_pago]
    );

    // Insertar los detalles del pedido y actualizar inventario
    for (const item of items.rows) {
      await pool.query(
        `INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4)`,
        [pedido.rows[0].id_pedido, item.id_producto, item.cantidad, item.precio_unitario]
      );

      // Descontar del stock
      await pool.query(
        `UPDATE productos SET cantidad_disponible = cantidad_disponible - $1 WHERE id_producto = $2`,
        [item.cantidad, item.id_producto]
      );

      // Registrar movimiento de inventario
      await pool.query(
        `INSERT INTO movimientos_inventario (id_producto, id_usuario, tipo_movimiento, cantidad, observaciones)
         VALUES ($1, $2, 'venta', $3, 'Venta generada automáticamente')`,
        [item.id_producto, id_usuario, item.cantidad]
      );
    }

    // Crear factura
    const factura = await pool.query(
      `INSERT INTO facturas_ventas (id_pedido, id_usuario, total, estado)
       VALUES ($1, $2, $3, 'emitida') RETURNING *`,
      [pedido.rows[0].id_pedido, id_usuario, total]
    );

    // Vaciar el carrito del usuario
    await pool.query('DELETE FROM carrito_detalle WHERE id_carrito = $1', [id_carrito]);

    return {
      pedido: pedido.rows[0],
      factura: factura.rows[0]
    };
  } catch (err) {
    throw err;
  }
};

// Listar pedidos de un usuario
const obtenerPedidosUsuario = async (id_usuario) => {
  const result = await pool.query(
    'SELECT * FROM pedidos WHERE id_usuario = $1 ORDER BY fecha DESC',
    [id_usuario]
  );
  return result.rows;
};

// Obtener detalle de un pedido
const obtenerDetallePedido = async (id_pedido) => {
  const result = await pool.query(
    `SELECT p.nombre, pd.cantidad, pd.precio_unitario,
            (pd.cantidad * pd.precio_unitario) AS subtotal
     FROM pedido_detalle pd
     JOIN productos p ON pd.id_producto = p.id_producto
     WHERE pd.id_pedido = $1`,
    [id_pedido]
  );
  return result.rows;
};

module.exports = {
  crearPedidoDesdeCarrito,
  obtenerPedidosUsuario,
  obtenerDetallePedido
};
