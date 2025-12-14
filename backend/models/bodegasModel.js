const pool = require('../config/db');

// Obtener todas las bodegas
const obtenerBodegas = async () => {
  try {
    const result = await pool.query(`
      SELECT 
        id_bodega,
        nombre,
        tipo,
        descripcion,
        capacidad_maxima,
        estado
      FROM bodegas 
      WHERE estado = true
      ORDER BY 
        CASE tipo 
          WHEN 'bodega' THEN 1 
          WHEN 'exhibicion' THEN 2 
          WHEN 'transito' THEN 3 
          ELSE 4 
        END,
        nombre
    `);
    return result.rows;
  } catch (error) {
    console.error('Error obteniendo bodegas:', error);
    throw error;
  }
};

// Obtener bodega por ID
const obtenerBodegaPorId = async (id_bodega) => {
  try {
    const result = await pool.query(`
      SELECT 
        id_bodega,
        nombre,
        tipo,
        descripcion,
        capacidad_maxima,
        estado
      FROM bodegas 
      WHERE id_bodega = $1 AND estado = true
    `, [id_bodega]);
    
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error obteniendo bodega por ID:', error);
    throw error;
  }
};

// Crear nueva bodega
const crearBodega = async ({ nombre, tipo, descripcion, capacidad_maxima }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verificar si ya existe una bodega con el mismo nombre
    const existeBodega = await client.query(
      'SELECT id_bodega FROM bodegas WHERE nombre = $1 AND estado = true',
      [nombre]
    );

    if (existeBodega.rowCount > 0) {
      throw new Error('Ya existe una bodega con ese nombre');
    }

    // Insertar nueva bodega
    const result = await client.query(`
      INSERT INTO bodegas (nombre, tipo, descripcion, capacidad_maxima)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [nombre, tipo, descripcion, capacidad_maxima]);

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Actualizar bodega
const actualizarBodega = async (id_bodega, { nombre, tipo, descripcion, capacidad_maxima, estado }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verificar si la bodega existe
    const bodegaExistente = await client.query(
      'SELECT id_bodega FROM bodegas WHERE id_bodega = $1',
      [id_bodega]
    );

    if (bodegaExistente.rowCount === 0) {
      throw new Error('Bodega no encontrada');
    }

    // Verificar nombre duplicado (excluyendo la bodega actual)
    const nombreDuplicado = await client.query(
      'SELECT id_bodega FROM bodegas WHERE nombre = $1 AND id_bodega != $2 AND estado = true',
      [nombre, id_bodega]
    );

    if (nombreDuplicado.rowCount > 0) {
      throw new Error('Ya existe otra bodega con ese nombre');
    }

    // Actualizar bodega
    const result = await client.query(`
      UPDATE bodegas 
      SET 
        nombre = COALESCE($2, nombre),
        tipo = COALESCE($3, tipo),
        descripcion = COALESCE($4, descripcion),
        capacidad_maxima = COALESCE($5, capacidad_maxima),
        estado = COALESCE($6, estado)
      WHERE id_bodega = $1
      RETURNING *
    `, [id_bodega, nombre, tipo, descripcion, capacidad_maxima, estado]);

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Eliminar bodega (soft delete)
const eliminarBodega = async (id_bodega) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verificar si la bodega existe
    const bodegaExistente = await client.query(
      'SELECT id_bodega FROM bodegas WHERE id_bodega = $1 AND estado = true',
      [id_bodega]
    );

    if (bodegaExistente.rowCount === 0) {
      throw new Error('Bodega no encontrada');
    }

    // Verificar si la bodega tiene inventario
    const tieneInventario = await client.query(
      'SELECT 1 FROM inventario_bodega WHERE id_bodega = $1 AND stock > 0 LIMIT 1',
      [id_bodega]
    );

    if (tieneInventario.rowCount > 0) {
      throw new Error('No se puede eliminar la bodega porque tiene productos en inventario');
    }

    // Realizar soft delete
    const result = await client.query(`
      UPDATE bodegas 
      SET estado = false 
      WHERE id_bodega = $1
      RETURNING id_bodega
    `, [id_bodega]);

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Obtener estadísticas de bodega
const obtenerEstadisticasBodega = async (id_bodega) => {
  try {
    const bodega = await obtenerBodegaPorId(id_bodega);
    if (!bodega) {
      throw new Error('Bodega no encontrada');
    }

    // Obtener productos en la bodega
    const productosResult = await pool.query(`
      SELECT 
        COUNT(*) as total_productos,
        COALESCE(SUM(stock), 0) as total_stock,
        COUNT(CASE WHEN stock <= 0 THEN 1 END) as productos_sin_stock
      FROM inventario_bodega 
      WHERE id_bodega = $1
    `, [id_bodega]);

    // Obtener productos con stock bajo
    const stockBajoResult = await pool.query(`
      SELECT COUNT(*) as productos_stock_bajo
      FROM inventario_bodega ib
      JOIN productos p ON ib.id_producto = p.id_producto
      WHERE ib.id_bodega = $1 AND ib.stock <= p.stock_minimo AND ib.stock > 0
    `, [id_bodega]);

    // Obtener capacidad utilizada
    const capacidadUtilizada = bodega.capacidad_maxima ? 
      (productosResult.rows[0].total_stock / bodega.capacidad_maxima) * 100 : 0;

    return {
      bodega,
      estadisticas: {
        total_productos: parseInt(productosResult.rows[0].total_productos),
        total_stock: parseInt(productosResult.rows[0].total_stock),
        productos_sin_stock: parseInt(productosResult.rows[0].productos_sin_stock),
        productos_stock_bajo: parseInt(stockBajoResult.rows[0].productos_stock_bajo),
        capacidad_utilizada: Math.round(capacidadUtilizada * 100) / 100
      }
    };
  } catch (error) {
    console.error('Error obteniendo estadísticas de bodega:', error);
    throw error;
  }
};

// Obtener inventario de una bodega específica
const obtenerInventarioBodega = async (id_bodega) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id_producto,
        p.nombre,
        p.marca,
        p.modelo,
        p.precio,
        ib.stock,
        p.stock_minimo,
        p.cantidad_disponible,
        c.nombre as categoria,
        (ib.stock <= p.stock_minimo AND ib.stock > 0) as stock_bajo,
        (ib.stock = 0) as sin_stock
      FROM inventario_bodega ib
      JOIN productos p ON ib.id_producto = p.id_producto
      LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
      LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
      WHERE ib.id_bodega = $1
      ORDER BY p.nombre
    `, [id_bodega]);
    
    return result.rows;
  } catch (error) {
    console.error('Error obteniendo inventario de bodega:', error);
    throw error;
  }
};

module.exports = {
  obtenerBodegas,
  obtenerBodegaPorId,
  crearBodega,
  actualizarBodega,
  eliminarBodega,
  obtenerEstadisticasBodega,
  obtenerInventarioBodega
};