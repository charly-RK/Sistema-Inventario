const pool = require('../config/db');

// Obtener estadísticas del dashboard
const obtenerEstadisticas = async (req, res) => {
  try {
    // Total de productos
    const totalProductos = await pool.query(
      `SELECT COUNT(*) as total FROM productos`
    );

    // Total de productos con stock bajo
    const stockBajo = await pool.query(
      `SELECT COUNT(*) as total 
       FROM productos 
       WHERE cantidad_disponible <= stock_minimo AND cantidad_disponible > 0`
    );

    // Ventas del mes actual
    const ventasMes = await pool.query(
      `SELECT 
         COUNT(*) as transacciones,
         COALESCE(SUM(total), 0) as total_ventas
       FROM facturas_ventas
       WHERE DATE_TRUNC('month', fecha_emision) = DATE_TRUNC('month', CURRENT_DATE)
       AND estado != 'anulada'`
    );

    // Ventas del mes anterior para comparación
    const ventasMesAnterior = await pool.query(
      `SELECT COALESCE(SUM(total), 0) as total_ventas
       FROM facturas_ventas
       WHERE DATE_TRUNC('month', fecha_emision) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
       AND estado != 'anulada'`
    );

    // Productos más vendidos
    const productosVendidos = await pool.query(
      `SELECT 
         p.nombre,
         SUM(fvd.cantidad) as cantidad_vendida,
         AVG(fvd.precio_unitario) as precio_promedio
       FROM facturas_ventas_detalle fvd
       JOIN productos p ON fvd.id_producto = p.id_producto
       JOIN facturas_ventas fv ON fvd.id_factura_venta = fv.id_factura_venta
       WHERE fv.estado != 'anulada'
       GROUP BY p.id_producto, p.nombre
       ORDER BY cantidad_vendida DESC
       LIMIT 5`
    );

    // Alertas de stock bajo
    const alertasStock = await pool.query(
      `SELECT 
         p.nombre,
         p.cantidad_disponible,
         p.stock_minimo,
         c.nombre as categoria
       FROM productos p
       LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
       LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
       WHERE p.cantidad_disponible <= p.stock_minimo AND p.cantidad_disponible > 0
       ORDER BY (p.cantidad_disponible::float / NULLIF(p.stock_minimo, 0)) ASC
       LIMIT 5`
    );

    // Actividad reciente (últimas ventas y movimientos)
    const actividadReciente = await pool.query(
      `SELECT 
         'venta' as tipo,
         fv.fecha_emision as fecha,
         CONCAT('Venta registrada - Factura #', fv.id_factura_venta) as descripcion,
         fv.total
       FROM facturas_ventas fv
       WHERE fv.estado != 'anulada'
       UNION ALL
       SELECT 
         'movimiento' as tipo,
         mi.fecha as fecha,
         CONCAT('Movimiento: ', mi.tipo_movimiento, ' - ', mi.observaciones) as descripcion,
         NULL as total
       FROM movimientos_inventario mi
       ORDER BY fecha DESC
       LIMIT 5`
    );

    // Ventas por mes (últimos 12 meses)
    const ventasPorMes = await pool.query(
      `SELECT 
         TO_CHAR(fecha_emision, 'Mon') as mes,
         TO_CHAR(fecha_emision, 'MM') as mes_num,
         COUNT(*) as pedidos,
         COALESCE(SUM(total), 0) as ventas
       FROM facturas_ventas
       WHERE fecha_emision >= CURRENT_DATE - INTERVAL '12 months'
       AND estado != 'anulada'
       GROUP BY TO_CHAR(fecha_emision, 'Mon'), TO_CHAR(fecha_emision, 'MM')
       ORDER BY TO_CHAR(fecha_emision, 'MM')::int`
    );

    // Inventario por ubicación
    const inventarioPorUbicacion = await pool.query(
      `SELECT 
         b.nombre as ubicacion,
         COUNT(DISTINCT ib.id_producto) as total,
         COALESCE(SUM(ib.stock), 0) as cantidad_total
       FROM bodegas b
       LEFT JOIN inventario_bodega ib ON b.id_bodega = ib.id_bodega
       GROUP BY b.id_bodega, b.nombre
       ORDER BY cantidad_total DESC`
    );

    // Inventario por categoría
    const inventarioPorCategoria = await pool.query(
      `SELECT 
         c.nombre as categoria,
         COUNT(DISTINCT p.id_producto) as total_productos,
         SUM(p.cantidad_disponible) as cantidad_total,
         SUM(p.cantidad_disponible * p.precio) as valor_total
       FROM categorias c
       LEFT JOIN productos_categorias pc ON c.id_categoria = pc.id_categoria
       LEFT JOIN productos p ON pc.id_producto = p.id_producto
       GROUP BY c.id_categoria, c.nombre
       HAVING COUNT(DISTINCT p.id_producto) > 0
       ORDER BY cantidad_total DESC`
    );

    const totalVentasMes = parseFloat(ventasMes.rows[0]?.total_ventas || 0);
    const totalVentasMesAnterior = parseFloat(ventasMesAnterior.rows[0]?.total_ventas || 0);
    const cambioVentas = totalVentasMesAnterior > 0
      ? ((totalVentasMes - totalVentasMesAnterior) / totalVentasMesAnterior * 100).toFixed(1)
      : 0;

    res.json({
      totalProductos: parseInt(totalProductos.rows[0]?.total || 0),
      stockBajo: parseInt(stockBajo.rows[0]?.total || 0),
      ventasMes: {
        total: totalVentasMes,
        transacciones: parseInt(ventasMes.rows[0]?.transacciones || 0),
        cambio: cambioVentas
      },
      productosVendidos: productosVendidos.rows,
      alertasStock: alertasStock.rows,
      actividadReciente: actividadReciente.rows,
      ventasPorMes: ventasPorMes.rows,
      inventarioPorUbicacion: inventarioPorUbicacion.rows,
      inventarioPorCategoria: inventarioPorCategoria.rows
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
};

module.exports = {
  obtenerEstadisticas
};


