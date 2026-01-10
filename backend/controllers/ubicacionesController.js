const pool = require('../config/db');

// Obtener resumen de ubicaciones por producto
const obtenerResumenUbicaciones = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id_producto,
        p.nombre as producto,
        p.marca,
        p.modelo,
        COALESCE(SUM(CASE WHEN b.tipo = 'exhibicion' THEN ib.stock ELSE 0 END), 0) as en_exhibicion,
        COALESCE(SUM(CASE WHEN b.tipo = 'bodega' THEN ib.stock ELSE 0 END), 0) as en_bodega,
        p.cantidad_disponible as total
      FROM productos p
      LEFT JOIN inventario_bodega ib ON p.id_producto = ib.id_producto
      LEFT JOIN bodegas b ON ib.id_bodega = b.id_bodega AND b.estado = true
      GROUP BY p.id_producto, p.nombre, p.marca, p.modelo, p.cantidad_disponible
      ORDER BY p.nombre
    `);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error obteniendo resumen de ubicaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el resumen de ubicaciones'
    });
  }
};

// Mover producto a exhibición
const moverAExhibicion = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_producto, cantidad, id_bodega_exhibicion = null, id_bodega_origen = null } = req.body;

    const id_usuario = req.user?.id || req.user?.id_usuario;

    if (!id_usuario) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    await client.query('BEGIN');

    let id_bodega_exh = id_bodega_exhibicion;
    if (!id_bodega_exh) {
      const bodegaRes = await client.query(
        `SELECT id_bodega FROM bodegas WHERE tipo = 'exhibicion' AND estado = true ORDER BY id_bodega LIMIT 1`
      );
      if (bodegaRes.rowCount === 0) {
        throw new Error('No hay bodegas de exhibición disponibles');
      }
      id_bodega_exh = bodegaRes.rows[0].id_bodega;
    }

    // Identificar bodega de origen
    let bodega_origen;

    if (id_bodega_origen) {
      // Si se especifica origen, verificar que tenga stock
      const bodegaSpecRes = await client.query(
        `SELECT ib.id_bodega, ib.stock, b.nombre 
         FROM inventario_bodega ib 
         JOIN bodegas b ON ib.id_bodega = b.id_bodega 
         WHERE ib.id_producto = $1 AND b.id_bodega = $2 AND ib.stock >= $3`,
        [id_producto, id_bodega_origen, cantidad]
      );

      if (bodegaSpecRes.rowCount === 0) {
        throw new Error('La bodega seleccionada no tiene suficiente stock');
      }
      bodega_origen = bodegaSpecRes.rows[0];
    } else {
      // Comportamiento original: buscar automáticamente
      const bodegaAlmacenRes = await client.query(
        `SELECT ib.id_bodega, ib.stock, b.nombre 
         FROM inventario_bodega ib 
         JOIN bodegas b ON ib.id_bodega = b.id_bodega 
         WHERE ib.id_producto = $1 AND b.tipo = 'bodega' AND ib.stock >= $2 
         ORDER BY ib.stock DESC LIMIT 1`,
        [id_producto, cantidad]
      );

      if (bodegaAlmacenRes.rowCount === 0) {
        throw new Error('No hay suficiente stock en bodegas de almacenamiento');
      }
      bodega_origen = bodegaAlmacenRes.rows[0];
    }

    await client.query(
      `SELECT trasladar_producto($1, $2, $3, $4, $5, $6)`,
      [id_producto, bodega_origen.id_bodega, id_bodega_exh, cantidad, id_usuario, 'Movido a exhibición']
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: `Producto movido a exhibición correctamente`,
      bodega_origen: bodega_origen.nombre,
      bodega_destino: 'Exhibición',
      cantidad_movida: cantidad
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en moverAExhibicion:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  } finally {
    client.release();
  }
};

// Mover producto a bodega
const moverABodega = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_producto, cantidad, id_bodega_destino = null, id_bodega_origen = null } = req.body;

    const id_usuario = req.user?.id || req.user?.id_usuario;

    if (!id_usuario) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    await client.query('BEGIN');

    let id_bodega_dest = id_bodega_destino;
    if (!id_bodega_dest) {
      const bodegaRes = await client.query(
        `SELECT id_bodega FROM bodegas WHERE tipo = 'bodega' AND estado = true ORDER BY id_bodega LIMIT 1`
      );
      if (bodegaRes.rowCount === 0) {
        throw new Error('No hay bodegas de almacenamiento disponibles');
      }
      id_bodega_dest = bodegaRes.rows[0].id_bodega;
    }

    // Identificar bodega de origen (exhibición)
    let bodega_origen;

    if (id_bodega_origen) {
      const bodegaSpecRes = await client.query(
        `SELECT ib.id_bodega, ib.stock, b.nombre 
             FROM inventario_bodega ib 
             JOIN bodegas b ON ib.id_bodega = b.id_bodega 
             WHERE ib.id_producto = $1 AND b.id_bodega = $2 AND ib.stock >= $3`,
        [id_producto, id_bodega_origen, cantidad]
      );

      if (bodegaSpecRes.rowCount === 0) {
        throw new Error('La bodega de exhibición seleccionada no tiene suficiente stock');
      }
      bodega_origen = bodegaSpecRes.rows[0];
    } else {
      // Automático
      const bodegaExhibicionRes = await client.query(
        `SELECT ib.id_bodega, ib.stock, b.nombre 
         FROM inventario_bodega ib 
         JOIN bodegas b ON ib.id_bodega = b.id_bodega 
         WHERE ib.id_producto = $1 AND b.tipo = 'exhibicion' AND ib.stock >= $2 
         ORDER BY ib.stock DESC LIMIT 1`,
        [id_producto, cantidad]
      );

      if (bodegaExhibicionRes.rowCount === 0) {
        throw new Error('No hay suficiente stock en exhibición');
      }
      bodega_origen = bodegaExhibicionRes.rows[0];
    }

    await client.query(
      `SELECT trasladar_producto($1, $2, $3, $4, $5, $6)`,
      [id_producto, bodega_origen.id_bodega, id_bodega_dest, cantidad, id_usuario, 'Movido a bodega']
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: `Producto movido a bodega correctamente`,
      bodega_origen: bodega_origen.nombre,
      bodega_destino: 'Bodega',
      cantidad_movida: cantidad
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en moverABodega:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  } finally {
    client.release();
  }
};

// Obtener detalle de stock por bodega para un producto
const obtenerDetalleInventarioProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
            SELECT 
                b.id_bodega,
                b.nombre,
                b.tipo,
                COALESCE(ib.stock, 0) as stock
            FROM bodegas b
            LEFT JOIN inventario_bodega ib ON b.id_bodega = ib.id_bodega AND ib.id_producto = $1
            WHERE b.estado = true
            ORDER BY b.tipo, b.nombre
        `, [id]);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error obteniendo detalle de inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener detalle'
    });
  }
};

// Obtener inventario por ubicación
const obtenerInventarioPorUbicacion = async (req, res) => {
  try {
    const query = `
      SELECT 
        p.id_producto,
        p.nombre as producto,
        p.marca,
        p.modelo,
        b.id_bodega,
        b.nombre as bodega,
        b.tipo as tipo_bodega,
        COALESCE(ib.stock, 0) as cantidad,
        p.cantidad_disponible as total_disponible
      FROM productos p
      CROSS JOIN bodegas b
      LEFT JOIN inventario_bodega ib ON p.id_producto = ib.id_producto AND b.id_bodega = ib.id_bodega
      WHERE b.estado = true
      ORDER BY p.nombre, b.tipo, b.nombre
    `;

    const result = await pool.query(query);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error obteniendo inventario por ubicación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el inventario por ubicación'
    });
  }
};

// NUEVA FUNCIÓN: Redistribuir stock entre bodega y exhibición
const redistribuirStock = async (req, res) => {
  const client = await pool.connect();
  try {
    const { id_producto, cantidad_exhibicion, cantidad_bodega } = req.body;
    const id_usuario = req.user?.id || req.user?.id_usuario;

    if (!id_producto || cantidad_exhibicion === undefined || cantidad_bodega === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Datos incompletos: id_producto, cantidad_exhibicion y cantidad_bodega son requeridos'
      });
    }

    if (!id_usuario) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no autenticado'
      });
    }

    await client.query('BEGIN');

    // Limpiar el inventario anterior del producto
    await client.query(
      `DELETE FROM inventario_bodega WHERE id_producto = $1`,
      [id_producto]
    );

    // Obtener bodegas de exhibición y almacenamiento
    const bodegasRes = await client.query(
      `SELECT id_bodega, tipo FROM bodegas WHERE estado = true AND tipo IN ('bodega', 'exhibicion')`
    );

    if (bodegasRes.rowCount < 2) {
      throw new Error('No hay bodegas disponibles para la redistribución');
    }

    const bodegaExhibicion = bodegasRes.rows.find(b => b.tipo === 'exhibicion');
    const bodegaAlmacen = bodegasRes.rows.find(b => b.tipo === 'bodega');

    // Insertar stock en exhibición
    if (cantidad_exhibicion > 0 && bodegaExhibicion) {
      await client.query(
        `INSERT INTO inventario_bodega (id_bodega, id_producto, stock) 
         VALUES ($1, $2, $3)
         ON CONFLICT (id_bodega, id_producto) 
         DO UPDATE SET stock = $3`,
        [bodegaExhibicion.id_bodega, id_producto, cantidad_exhibicion]
      );
    }

    // Insertar stock en bodega
    if (cantidad_bodega > 0 && bodegaAlmacen) {
      await client.query(
        `INSERT INTO inventario_bodega (id_bodega, id_producto, stock) 
         VALUES ($1, $2, $3)
         ON CONFLICT (id_bodega, id_producto) 
         DO UPDATE SET stock = $3`,
        [bodegaAlmacen.id_bodega, id_producto, cantidad_bodega]
      );
    }

    // Registrar movimiento en historial
    await client.query(
      `INSERT INTO movimientos_inventario 
       (id_producto, id_usuario, tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        id_producto,
        id_usuario,
        'ajuste',
        cantidad_exhibicion + cantidad_bodega,
        0,
        cantidad_exhibicion + cantidad_bodega,
        `Redistribución: ${cantidad_exhibicion} en exhibición, ${cantidad_bodega} en bodega`
      ]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Stock redistribuido correctamente',
      data: {
        id_producto,
        cantidad_exhibicion,
        cantidad_bodega
      }
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en redistribuirStock:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  } finally {
    client.release();
  }
};

module.exports = {
  obtenerResumenUbicaciones,
  moverAExhibicion,
  moverABodega,
  obtenerInventarioPorUbicacion,
  redistribuirStock,
  obtenerDetalleInventarioProducto
};