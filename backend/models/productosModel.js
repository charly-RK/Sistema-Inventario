// models/productosModel.js
const pool = require('../config/db');
const NotificacionesController = require('../controllers/notificacionesController');

const createProduct = async ({
  nombre,
  marca,
  modelo,
  precio,
  descripcion,
  cantidad_disponible = 0,
  stock_minimo = 10,
  id_categoria,
  id_proveedor,
  codigo_proveedor,
  precio_compra,
  imagenes = []
}) => {
  try {
    await pool.query('BEGIN');

    // Insertar producto principal
    const qProducto = `
      INSERT INTO productos 
        (nombre, marca, modelo, precio, descripcion, cantidad_disponible, stock_minimo)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const valuesProducto = [nombre, marca, modelo, precio, descripcion, cantidad_disponible, stock_minimo];
    const { rows } = await pool.query(qProducto, valuesProducto);
    const producto = rows[0];

    // Asociar categoría si se proporciona
    if (id_categoria) {
      await pool.query(
        `INSERT INTO productos_categorias (id_producto, id_categoria) VALUES ($1, $2)`,
        [producto.id_producto, id_categoria]
      );
    }

    // Asociar proveedor si se proporciona
    if (id_proveedor) {
      await pool.query(
        `INSERT INTO productos_proveedores (id_producto, id_proveedor, codigo_proveedor, precio_compra) 
         VALUES ($1, $2, $3, $4)`,
        [producto.id_producto, id_proveedor, codigo_proveedor || null, precio_compra || null]
      );
    }

    // Insertar imágenes
    for (let i = 0; i < imagenes.length; i++) {
      await pool.query(
        `INSERT INTO productos_imagenes (id_producto, url, orden) VALUES ($1, $2, $3)`,
        [producto.id_producto, imagenes[i], i + 1]
      );
    }

    await pool.query('COMMIT');
    return producto;
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  }
};

// Obtener todos los productos con categorías, proveedores e imágenes
const getAll = async () => {
  const { rows } = await pool.query(`
    SELECT 
      p.*,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object('id_categoria', c.id_categoria, 'nombre', c.nombre))
        FILTER (WHERE c.id_categoria IS NOT NULL),
        '[]'
      ) AS categorias,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object(
          'id_proveedor', pr.id_proveedor, 
          'nombre', pr.nombre,
          'codigo_proveedor', pp.codigo_proveedor,
          'precio_compra', pp.precio_compra
        ))
        FILTER (WHERE pr.id_proveedor IS NOT NULL),
        '[]'
      ) AS proveedores,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object('id_imagen', pi.id_imagen, 'url', pi.url, 'orden', pi.orden))
        FILTER (WHERE pi.id_imagen IS NOT NULL),
        '[]'
      ) AS imagenes
    FROM productos p
    LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
    LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
    LEFT JOIN productos_proveedores pp ON p.id_producto = pp.id_producto
    LEFT JOIN proveedores pr ON pp.id_proveedor = pr.id_proveedor
    LEFT JOIN productos_imagenes pi ON p.id_producto = pi.id_producto
    GROUP BY p.id_producto
    ORDER BY p.fecha_creacion DESC;
  `);
  return rows;
};

// Obtener producto por ID
const getById = async (id) => {
  const { rows } = await pool.query(`
    SELECT 
      p.*,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object('id_categoria', c.id_categoria, 'nombre', c.nombre))
        FILTER (WHERE c.id_categoria IS NOT NULL),
        '[]'
      ) AS categorias,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object(
          'id_proveedor', pr.id_proveedor, 
          'nombre', pr.nombre,
          'ruc', pr.ruc,
          'codigo_proveedor', pp.codigo_proveedor,
          'precio_compra', pp.precio_compra
        ))
        FILTER (WHERE pr.id_proveedor IS NOT NULL),
        '[]'
      ) AS proveedores,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object('id_imagen', pi.id_imagen, 'url', pi.url, 'orden', pi.orden))
        FILTER (WHERE pi.id_imagen IS NOT NULL),
        '[]'
      ) AS imagenes
    FROM productos p
    LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
    LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
    LEFT JOIN productos_proveedores pp ON p.id_producto = pp.id_producto
    LEFT JOIN proveedores pr ON pp.id_proveedor = pr.id_proveedor
    LEFT JOIN productos_imagenes pi ON p.id_producto = pi.id_producto
    WHERE p.id_producto = $1
    GROUP BY p.id_producto;
  `, [id]);
  return rows[0];
};

// Actualizar producto
const update = async (id, fields, nuevasImagenes = [], eliminarImagenesIds = []) => {
  try {
    await pool.query('BEGIN');

    // Actualizar campos del producto
    const q = `
      UPDATE productos SET
        nombre = COALESCE($2, nombre),
        marca = COALESCE($3, marca),
        modelo = COALESCE($4, modelo),
        precio = COALESCE($5, precio),
        descripcion = COALESCE($6, descripcion),
        stock_minimo = COALESCE($7, stock_minimo),
        cantidad_disponible = COALESCE($8, cantidad_disponible),
        fecha_actualizacion = CURRENT_TIMESTAMP
      WHERE id_producto = $1
      RETURNING *;
    `;

    const vals = [
      id,
      fields.nombre ?? null,
      fields.marca ?? null,
      fields.modelo ?? null,
      fields.precio ?? null,
      fields.descripcion ?? null,
      fields.stock_minimo ?? null,
      typeof fields.cantidad_disponible !== 'undefined' ? fields.cantidad_disponible : null
    ];

    const { rows } = await pool.query(q, vals);
    const producto = rows[0];

    // Actualizar categoría si se proporciona
    if (fields.id_categoria !== undefined) {
      await pool.query('DELETE FROM productos_categorias WHERE id_producto = $1', [id]);
      if (fields.id_categoria) {
        await pool.query(
          'INSERT INTO productos_categorias (id_producto, id_categoria) VALUES ($1, $2)',
          [id, fields.id_categoria]
        );
      }
    }

    // Actualizar proveedor si se proporciona
    if (fields.id_proveedor !== undefined) {
      await pool.query('DELETE FROM productos_proveedores WHERE id_producto = $1', [id]);
      if (fields.id_proveedor) {
        await pool.query(
          `INSERT INTO productos_proveedores (id_producto, id_proveedor, codigo_proveedor, precio_compra) 
           VALUES ($1, $2, $3, $4)`,
          [id, fields.id_proveedor, fields.codigo_proveedor || null, fields.precio_compra || null]
        );
      }
    }

    // Eliminar imágenes seleccionadas
    if (eliminarImagenesIds.length > 0) {
      const ids = eliminarImagenesIds.map(Number);
      await pool.query(
        `DELETE FROM productos_imagenes WHERE id_imagen = ANY($1::int[])`,
        [ids]
      );
    }

    // Agregar nuevas imágenes
    if (nuevasImagenes.length > 0) {
      // Obtener el máximo orden actual
      const { rows: maxOrder } = await pool.query(
        'SELECT COALESCE(MAX(orden), 0) as max_orden FROM productos_imagenes WHERE id_producto = $1',
        [id]
      );
      let orden = maxOrder[0].max_orden + 1;

      for (let i = 0; i < nuevasImagenes.length; i++) {
        await pool.query(
          'INSERT INTO productos_imagenes (id_producto, url, orden) VALUES ($1, $2, $3)',
          [id, nuevasImagenes[i], orden + i]
        );
      }
    }

    await pool.query('COMMIT');
    return producto;

  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  }
};

// Eliminar producto
const remove = async (id) => {
  const res = await pool.query('DELETE FROM productos WHERE id_producto = $1', [id]);
  return res.rowCount > 0;
};

// Ajustar stock con registro en movimientos_inventario
const adjustStock = async (id_producto, delta, id_usuario, id_bodega = null, observaciones = '') => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Actualizar stock del producto
    const updateRes = await client.query(
      `UPDATE productos
       SET cantidad_disponible = GREATEST(0, cantidad_disponible + $1),
           fecha_actualizacion = CURRENT_TIMESTAMP
       WHERE id_producto = $2
       RETURNING *;`,
      [delta, id_producto]
    );

    if (updateRes.rowCount === 0) {
      throw new Error('Producto no encontrado');
    }

    const producto = updateRes.rows[0];

    // Actualizar inventario de bodega si se especifica
    if (id_bodega) {
      await client.query(
        `INSERT INTO inventario_bodega (id_bodega, id_producto, stock)
         VALUES ($1, $2, $3)
         ON CONFLICT (id_bodega, id_producto) 
         DO UPDATE SET stock = inventario_bodega.stock + $3`,
        [id_bodega, id_producto, delta]
      );
    }

    // Registrar movimiento en inventario
    let tipo_movimiento = delta > 0 ? 'entrada' : 'salida';
    await client.query(
      `INSERT INTO movimientos_inventario 
        (id_producto, id_usuario, id_bodega, tipo_movimiento, cantidad, observaciones)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id_producto, id_usuario, id_bodega, tipo_movimiento, Math.abs(delta), observaciones]
    );

    // Verificar stock bajo y notificar
    if (producto.cantidad_disponible <= producto.stock_minimo) {
      const resUsuarios = await client.query(
        `SELECT u.id_usuario 
         FROM usuarios u
         INNER JOIN roles r ON u.id_rol = r.id_rol
         WHERE r.nombre IN ('administrador','empleado') AND u.estado = true`
      );

      for (const user of resUsuarios.rows) {
        await NotificacionesController.crearNotificacion(
          user.id_usuario,
          `Alerta: El producto "${producto.nombre}" tiene stock bajo (${producto.cantidad_disponible}) - Mínimo: ${producto.stock_minimo}`,
          'alerta_stock'
        );
      }
    }

    await client.query('COMMIT');
    return producto;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Obtener productos con stock bajo
const getLowStockProducts = async (umbral = null) => {
  let query = `
    SELECT p.*, c.nombre as categoria_nombre
    FROM productos p
    LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
    LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
    WHERE p.cantidad_disponible <= p.stock_minimo
    ORDER BY p.cantidad_disponible ASC
  `;
  
  const values = [];
  
  if (umbral !== null) {
    query = `
      SELECT p.*, c.nombre as categoria_nombre
      FROM productos p
      LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
      LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
      WHERE p.cantidad_disponible <= $1
      ORDER BY p.cantidad_disponible ASC
    `;
    values.push(umbral);
  }

  const res = await pool.query(query, values);
  return res.rows;
};

// Obtener categorías disponibles
const getCategorias = async () => {
  const res = await pool.query('SELECT id_categoria, nombre FROM categorias ORDER BY nombre');
  return res.rows;
};

// Obtener proveedores disponibles
const getProveedores = async () => {
  const res = await pool.query('SELECT id_proveedor, nombre, ruc FROM proveedores WHERE estado = true ORDER BY nombre');
  return res.rows;
};

// Obtener bodegas disponibles
const getBodegas = async () => {
  const res = await pool.query('SELECT id_bodega, nombre, tipo FROM bodegas WHERE estado = true ORDER BY nombre');
  return res.rows;
};

module.exports = {
  createProduct,
  getAll,
  getById,
  update,
  remove,
  adjustStock,
  getLowStockProducts,
  getCategorias,
  getProveedores,
  getBodegas
};