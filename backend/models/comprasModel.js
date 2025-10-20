// models/comprasModel.js
const pool = require('../config/db');

// Registrar una nueva factura de compra con detalles
const registrarCompra = async (id_proveedor, id_usuario, detalles) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Crear factura base
    const facturaQuery = `
      INSERT INTO facturas_compras (id_proveedor, id_usuario, total, estado)
      VALUES ($1, $2, 0, 'pagada')
      RETURNING id_factura_compra;
    `;
    const facturaResult = await client.query(facturaQuery, [id_proveedor, id_usuario]);
    const id_factura_compra = facturaResult.rows[0].id_factura_compra;

    let totalFactura = 0;

    // Recorrer los productos del detalle
    for (const item of detalles) {
      const { id_producto, cantidad, precio_unitario } = item;

      // Verificar que el producto exista
      const existeProducto = await client.query(
        `SELECT id_producto, cantidad_disponible FROM productos WHERE id_producto = $1;`,
        [id_producto]
      );

      if (existeProducto.rowCount === 0) {
        throw new Error(`El producto con ID ${id_producto} no existe.`);
      }

      const subtotal = cantidad * precio_unitario;
      totalFactura += subtotal;

      // Insertar detalle de compra
      await client.query(
        `INSERT INTO facturas_compras_detalle (id_factura_compra, id_producto, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4);`,
        [id_factura_compra, id_producto, cantidad, precio_unitario]
      );

      // Insertar movimiento de inventario
      const observacion = `Compra a proveedor #${id_proveedor} - Factura #${id_factura_compra}`;
      await client.query(
        `INSERT INTO movimientos_inventario (id_producto, id_usuario, tipo_movimiento, cantidad, observaciones)
         VALUES ($1, $2, 'compra', $3, $4);`,
        [id_producto, id_usuario, cantidad, observacion]
      );

      // Actualizar stock del producto
      const updateStockQuery = `
        UPDATE productos
        SET cantidad_disponible = cantidad_disponible + $1,
            fecha_actualizacion = CURRENT_TIMESTAMP
        WHERE id_producto = $2
        RETURNING cantidad_disponible;
      `;
      const stockRes = await client.query(updateStockQuery, [cantidad, id_producto]);
      const nuevoStock = stockRes.rows[0].cantidad_disponible;

      console.log(`Stock actualizado para producto ${id_producto}: nuevo stock = ${nuevoStock}`);
    }

    // Actualizar el total de la factura
    await client.query(
      `UPDATE facturas_compras SET total = $1 WHERE id_factura_compra = $2;`,
      [totalFactura, id_factura_compra]
    );

    await client.query('COMMIT');

    console.log(` Compra registrada correctamente (Factura #${id_factura_compra})`);
    return { id_factura_compra, total: totalFactura };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(' Error registrando compra:', error.message);
    throw error;
  } finally {
    client.release();
  }
};

// Listar todas las facturas
const obtenerFacturas = async () => {
  const res = await pool.query(`
    SELECT fc.*, p.nombre AS proveedor
    FROM facturas_compras fc
    JOIN proveedores p ON fc.id_proveedor = p.id_proveedor
    ORDER BY fc.fecha DESC;
  `);
  return res.rows;
};

// Obtener detalles de una factura específica
const obtenerDetalleFactura = async (id_factura_compra) => {
  const res = await pool.query(
    `
    SELECT d.*, pr.nombre AS producto
    FROM facturas_compras_detalle d
    JOIN productos pr ON d.id_producto = pr.id_producto
    WHERE d.id_factura_compra = $1;
    `,
    [id_factura_compra]
  );
  return res.rows;
};

module.exports = {
  registrarCompra,
  obtenerFacturas,
  obtenerDetalleFactura,
};
