const pool = require('../config/db');

// Reporte de ventas
const reporteVentas = async (req, res) => {
  try {
    const { fechaDesde, fechaHasta } = req.query;

    let query = `
      SELECT 
        fv.id_factura_venta,
        fv.fecha_emision,
        fv.total,
        fv.estado,
        fv.metodo_pago,
        c.nombres || ' ' || COALESCE(c.apellidos, '') as cliente_nombre,
        c.cedula_ruc as cliente_cedula,
        u.nombre as vendedor,
        COUNT(fvd.id_detalle_venta) as cantidad_productos
      FROM facturas_ventas fv
      LEFT JOIN clientes c ON fv.id_cliente = c.id_cliente
      JOIN usuarios u ON fv.id_usuario = u.id_usuario
      LEFT JOIN facturas_ventas_detalle fvd ON fv.id_factura_venta = fvd.id_factura_venta
      WHERE fv.estado != 'anulada'
    `;

    const params = [];
    if (fechaDesde) {
      params.push(fechaDesde);
      query += ` AND fv.fecha_emision >= $${params.length}`;
    }
    if (fechaHasta) {
      params.push(fechaHasta);
      query += ` AND fv.fecha_emision <= $${params.length}`;
    }

    query += ` GROUP BY fv.id_factura_venta, c.nombres, c.apellidos, c.cedula_ruc, u.nombre
               ORDER BY fv.fecha_emision DESC`;

    const result = await pool.query(query, params);

    // Obtener totales
    const totales = await pool.query(
      `SELECT 
         COUNT(*) as total_ventas,
         COALESCE(SUM(total), 0) as total_monto
       FROM facturas_ventas
       WHERE estado != 'anulada'
       ${fechaDesde ? `AND fecha_emision >= '${fechaDesde}'` : ''}
       ${fechaHasta ? `AND fecha_emision <= '${fechaHasta}'` : ''}`
    );

    res.json({
      ventas: result.rows,
      totales: totales.rows[0]
    });
  } catch (error) {
    console.error('Error al generar reporte de ventas:', error);
    res.status(500).json({ message: 'Error al generar reporte de ventas', error: error.message });
  }
};

// Reporte de stock bajo
const reporteStockBajo = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
         p.id_producto,
         p.nombre,
         p.marca,
         p.modelo,
         p.cantidad_disponible,
         p.stock_minimo,
         p.precio,
         c.nombre as categoria,
         (p.cantidad_disponible::float / NULLIF(p.stock_minimo, 0)) * 100 as porcentaje_stock,
         CASE 
           WHEN p.cantidad_disponible <= (p.stock_minimo * 0.5) THEN 'alta'
           WHEN p.cantidad_disponible <= p.stock_minimo THEN 'media'
           ELSE 'baja'
         END as criticidad
       FROM productos p
       LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
       LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
       WHERE p.cantidad_disponible <= p.stock_minimo AND p.cantidad_disponible > 0
       ORDER BY (p.cantidad_disponible::float / NULLIF(p.stock_minimo, 0)) ASC`
    );

    res.json({
      productos: result.rows,
      total: result.rows.length
    });
  } catch (error) {
    console.error('Error al generar reporte de stock bajo:', error);
    res.status(500).json({ message: 'Error al generar reporte de stock bajo', error: error.message });
  }
};

// Reporte de movimientos
const reporteMovimientos = async (req, res) => {
  try {
    const { fechaDesde, fechaHasta, tipoMovimiento } = req.query;

    let query = `
      SELECT 
        mi.id_movimiento,
        mi.fecha,
        mi.tipo_movimiento,
        mi.cantidad,
        mi.observaciones,
        p.nombre as producto,
        p.marca,
        p.modelo,
        u.nombre as usuario
      FROM movimientos_inventario mi
      JOIN productos p ON mi.id_producto = p.id_producto
      LEFT JOIN usuarios u ON mi.id_usuario = u.id_usuario
      WHERE 1=1
    `;

    const params = [];
    if (fechaDesde) {
      params.push(fechaDesde);
      query += ` AND mi.fecha >= $${params.length}`;
    }
    if (fechaHasta) {
      params.push(fechaHasta);
      query += ` AND mi.fecha <= $${params.length}`;
    }
    if (tipoMovimiento) {
      params.push(tipoMovimiento);
      query += ` AND mi.tipo_movimiento = $${params.length}`;
    }

    query += ` ORDER BY mi.fecha DESC LIMIT 500`;

    const result = await pool.query(query, params);

    // Resumen por tipo
    const resumen = await pool.query(
      `SELECT 
         tipo_movimiento,
         COUNT(*) as cantidad,
         SUM(cantidad) as total_cantidad
       FROM movimientos_inventario
       WHERE 1=1
       ${fechaDesde ? `AND fecha >= '${fechaDesde}'` : ''}
       ${fechaHasta ? `AND fecha <= '${fechaHasta}'` : ''}
       ${tipoMovimiento ? `AND tipo_movimiento = '${tipoMovimiento}'` : ''}
       GROUP BY tipo_movimiento`
    );

    res.json({
      movimientos: result.rows,
      resumen: resumen.rows
    });
  } catch (error) {
    console.error('Error al generar reporte de movimientos:', error);
    res.status(500).json({ message: 'Error al generar reporte de movimientos', error: error.message });
  }
};

module.exports = {
  reporteVentas,
  reporteStockBajo,
  reporteMovimientos
};


