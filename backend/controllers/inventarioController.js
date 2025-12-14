const pool = require('../config/db');

// Obtener datos del inventario
const obtenerDatosInventario = async (req, res) => {
  try {
    // Resumen general
    const totalProductos = await pool.query(
      `SELECT COUNT(*) as total FROM productos`
    );

    const valorTotal = await pool.query(
      `SELECT COALESCE(SUM(cantidad_disponible * precio), 0) as valor_total FROM productos`
    );

    const enExhibicion = await pool.query(
      `SELECT COUNT(DISTINCT ib.id_producto) as total, COALESCE(SUM(ib.stock), 0) as cantidad
       FROM inventario_bodega ib
       JOIN bodegas b ON ib.id_bodega = b.id_bodega
       WHERE LOWER(b.nombre) LIKE '%exhibición%' OR LOWER(b.nombre) LIKE '%exhibicion%'`
    );

    const stockBajo = await pool.query(
      `SELECT COUNT(*) as total 
       FROM productos 
       WHERE cantidad_disponible <= stock_minimo AND cantidad_disponible > 0`
    );

    // Inventario por categoría
    const porCategoria = await pool.query(
      `SELECT 
         c.nombre as categoria,
         COUNT(DISTINCT p.id_producto) as total_productos,
         SUM(p.cantidad_disponible) as cantidad_total,
         SUM(p.cantidad_disponible * p.precio) as valor_total,
         COALESCE(SUM(CASE WHEN LOWER(b.nombre) LIKE '%exhibición%' OR LOWER(b.nombre) LIKE '%exhibicion%' THEN ib.stock ELSE 0 END), 0) as exhibicion,
         COALESCE(SUM(CASE WHEN LOWER(b.nombre) NOT LIKE '%exhibición%' AND LOWER(b.nombre) NOT LIKE '%exhibicion%' THEN ib.stock ELSE 0 END), 0) as bodega,
         COUNT(CASE WHEN p.cantidad_disponible <= p.stock_minimo AND p.cantidad_disponible > 0 THEN 1 END) as stock_bajo
       FROM categorias c
       LEFT JOIN productos_categorias pc ON c.id_categoria = pc.id_categoria
       LEFT JOIN productos p ON pc.id_producto = p.id_producto
       LEFT JOIN inventario_bodega ib ON p.id_producto = ib.id_producto
       LEFT JOIN bodegas b ON ib.id_bodega = b.id_bodega
       GROUP BY c.id_categoria, c.nombre
       HAVING COUNT(DISTINCT p.id_producto) > 0
       ORDER BY cantidad_total DESC`
    );

    // Inventario por ubicación
    const porUbicacion = await pool.query(
      `SELECT 
         b.nombre as ubicacion,
         COUNT(DISTINCT ib.id_producto) as total,
         COALESCE(SUM(ib.stock), 0) as cantidad_total
       FROM bodegas b
       LEFT JOIN inventario_bodega ib ON b.id_bodega = ib.id_bodega
       GROUP BY b.id_bodega, b.nombre
       ORDER BY cantidad_total DESC`
    );

    // Alertas de stock bajo
    const alertasStock = await pool.query(
      `SELECT 
         p.nombre as producto,
         p.cantidad_disponible as actual,
         p.stock_minimo as minimo,
         c.nombre as categoria,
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
      resumen: {
        totalProductos: parseInt(totalProductos.rows[0]?.total || 0),
        valorTotal: parseFloat(valorTotal.rows[0]?.valor_total || 0),
        enExhibicion: {
          total: parseInt(enExhibicion.rows[0]?.total || 0),
          cantidad: parseInt(enExhibicion.rows[0]?.cantidad || 0)
        },
        stockBajo: parseInt(stockBajo.rows[0]?.total || 0)
      },
      porCategoria: porCategoria.rows,
      porUbicacion: porUbicacion.rows,
      alertasStock: alertasStock.rows
    });
  } catch (error) {
    console.error('Error al obtener datos de inventario:', error);
    res.status(500).json({ message: 'Error al obtener datos de inventario', error: error.message });
  }
};

module.exports = {
  obtenerDatosInventario
};


