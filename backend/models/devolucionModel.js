const pool = require('../config/db');

// 🔹 Crear devolución
async function registrarDevolucion(data) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO devoluciones 
        (tipo_devolucion, id_factura_venta, id_producto, id_usuario, cantidad, motivo, estado)
       VALUES ($1, $2, $3, $4, $5, $6, 'procesada')
       RETURNING id_devolucion`,
      [
        data.tipo_devolucion,
        data.id_factura_venta || null,
        data.id_producto,
        data.id_usuario,
        data.cantidad,
        data.motivo,
      ]
    );

    const tipoMov =
      data.tipo_devolucion === 'cliente' ? 'entrada' : 'salida';

    await client.query(
      `INSERT INTO movimientos_inventario (id_producto, id_usuario, tipo_movimiento, cantidad, observaciones)
       VALUES ($1, $2, $3, $4, 'Devolución de producto')`,
      [data.id_producto, data.id_usuario, tipoMov, data.cantidad]
    );

    const stockSQL =
      data.tipo_devolucion === 'cliente'
        ? `cantidad_disponible = cantidad_disponible + $1`
        : `cantidad_disponible = cantidad_disponible - $1`;

    await client.query(
      `UPDATE productos SET ${stockSQL} WHERE id_producto = $2`,
      [data.cantidad, data.id_producto]
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// 🔹 Obtener todas las devoluciones
async function obtenerDevoluciones() {
  const result = await pool.query(`
    SELECT d.*, p.nombre AS producto, u.nombre AS usuario
    FROM devoluciones d
    JOIN productos p ON d.id_producto = p.id_producto
    JOIN usuarios u ON d.id_usuario = u.id_usuario
    ORDER BY d.fecha DESC
  `);
  return result.rows;
}

// 🔹 Obtener una devolución por ID
async function obtenerDevolucionPorId(id) {
  const result = await pool.query(
    `SELECT * FROM devoluciones WHERE id_devolucion = $1`,
    [id]
  );
  return result.rows[0];
}

// 🔹 Actualizar estado
async function actualizarDevolucion(id, estado) {
  const result = await pool.query(
    `UPDATE devoluciones SET estado = $1 WHERE id_devolucion = $2 RETURNING *`,
    [estado, id]
  );
  return result.rows[0];
}

// 🔹 Eliminar devolución
async function eliminarDevolucion(id) {
  await pool.query(`DELETE FROM devoluciones WHERE id_devolucion = $1`, [id]);
  return { success: true };
}

module.exports = {
  registrarDevolucion,
  obtenerDevoluciones,
  obtenerDevolucionPorId,
  actualizarDevolucion,
  eliminarDevolucion,
};
