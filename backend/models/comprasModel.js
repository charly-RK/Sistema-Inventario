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

      // Actualizar stock
      await client.query(
        `
        UPDATE productos
        SET cantidad_disponible = cantidad_disponible + $1,
            fecha_actualizacion = CURRENT_TIMESTAMP
        WHERE id_producto = $2;
        `,
        [cantidad, id_producto]
      );
    }

    // Actualizar total
    await client.query(
      `UPDATE facturas_compras SET total = $1 WHERE id_factura_compra = $2;`,
      [totalFactura, id_factura_compra]
    );

    await client.query('COMMIT');

    console.log(`Compra registrada correctamente (Factura #${id_factura_compra})`);
    return { id_factura_compra, total: totalFactura };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error registrando compra:', error.message);
    throw error;
  } finally {
    client.release();
  }
};

//  Listar todas las facturas con proveedor, usuario y detalles
const obtenerFacturas = async () => {
  const facturasRes = await pool.query(`
    SELECT 
      fc.id_factura_compra,
      fc.id_proveedor,
      fc.id_usuario,
      fc.fecha,
      fc.total,
      fc.estado,
      -- Datos del proveedor
      p.nombre AS proveedor_nombre,
      p.ruc AS proveedor_ruc,
      p.telefono AS proveedor_telefono,
      p.correo AS proveedor_correo,
      -- Datos del usuario
      u.nombre AS usuario_nombre,
      u.correo AS usuario_correo
    FROM facturas_compras fc
    JOIN proveedores p ON fc.id_proveedor = p.id_proveedor
    JOIN usuarios u ON fc.id_usuario = u.id_usuario
    ORDER BY fc.fecha DESC;
  `);

  const facturas = facturasRes.rows;

  for (const factura of facturas) {
    const detallesRes = await pool.query(
      `
      SELECT 
        d.id_detalle_compra,
        d.id_producto,
        d.cantidad,
        d.precio_unitario,
        (d.cantidad * d.precio_unitario) AS subtotal,
        pr.nombre AS producto_nombre,
        pr.marca AS producto_marca,
        pr.modelo AS producto_modelo
      FROM facturas_compras_detalle d
      JOIN productos pr ON d.id_producto = pr.id_producto
      WHERE d.id_factura_compra = $1;
      `,
      [factura.id_factura_compra]
    );

    factura.detalles = detallesRes.rows;

    // Estructura de proveedor
    factura.proveedor = {
      id_proveedor: factura.id_proveedor,
      nombre: factura.proveedor_nombre,
      ruc: factura.proveedor_ruc,
      telefono: factura.proveedor_telefono,
      correo: factura.proveedor_correo,
    };

    //  Estructura del usuario
    factura.usuario = {
      id_usuario: factura.id_usuario,
      nombre: factura.usuario_nombre,
      correo: factura.usuario_correo,
    };
  }

  return facturas;
};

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
