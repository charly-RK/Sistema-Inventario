const pool = require('../config/db');

const createProduct = async ({
  nombre,
  marca,
  modelo,
  precio,
  descripcion,
  estado = 'en bodega',
  cantidad_disponible = 0,
  id_categoria,
  imagenes = []
}) => {
  try {
    await pool.query('BEGIN');

    const qProducto = `
      INSERT INTO productos
        (nombre, marca, modelo, precio, descripcion, estado, cantidad_disponible)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *;
    `;
    const valuesProducto = [nombre, marca, modelo, precio, descripcion, estado, cantidad_disponible];
    const { rows } = await pool.query(qProducto, valuesProducto);
    const producto = rows[0];

    if (id_categoria) {
      await pool.query(
        `INSERT INTO productos_categorias (id_producto, id_categoria) VALUES ($1, $2)`,
        [producto.id_producto, id_categoria]
      );
    }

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

// Obtener todos los productos con categorías e imágenes
const getAll = async () => {
  const { rows } = await pool.query(`
    SELECT 
    p.*,
    COALESCE(
      json_agg(jsonb_build_object('id_categoria', c.id_categoria, 'nombre', c.nombre))
      FILTER (WHERE c.id_categoria IS NOT NULL),
      '[]'
    ) AS categorias,
    COALESCE(
      json_agg(jsonb_build_object('id_imagen', pi.id_imagen, 'url', pi.url, 'orden', pi.orden))
      FILTER (WHERE pi.id_imagen IS NOT NULL),
      '[]'
    ) AS imagenes
  FROM productos p
  LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
  LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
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
      json_agg(jsonb_build_object('id_categoria', c.id_categoria, 'nombre', c.nombre))
      FILTER (WHERE c.id_categoria IS NOT NULL),
      '[]'
    ) AS categorias,
    COALESCE(
      json_agg(jsonb_build_object('id_imagen', pi.id_imagen, 'url', pi.url, 'orden', pi.orden))
      FILTER (WHERE pi.id_imagen IS NOT NULL),
      '[]'
    ) AS imagenes
  FROM productos p
  LEFT JOIN productos_categorias pc ON p.id_producto = pc.id_producto
  LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
  LEFT JOIN productos_imagenes pi ON p.id_producto = pi.id_producto
  WHERE p.id_producto = $1
  GROUP BY p.id_producto;
  `, [id]);
  return rows[0];
};


// Actualizar producto
const update = async (id, fields, imagenes = []) => {
  try {
    await pool.query('BEGIN');

    const q = `
      UPDATE productos SET
        nombre = COALESCE($2, nombre),
        marca = COALESCE($3, marca),
        modelo = COALESCE($4, modelo),
        precio = COALESCE($5, precio),
        descripcion = COALESCE($6, descripcion),
        estado = COALESCE($7, estado),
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
      fields.estado ?? null,
      typeof fields.cantidad_disponible !== 'undefined' ? fields.cantidad_disponible : null
    ];

    const { rows } = await pool.query(q, vals);
    const producto = rows[0];

    // Actualizar categoría (separando DELETE e INSERT)
    if (fields.id_categoria) {
      await pool.query('DELETE FROM productos_categorias WHERE id_producto = $1', [id]);
      await pool.query('INSERT INTO productos_categorias (id_producto, id_categoria) VALUES ($1, $2)', [id, fields.id_categoria]);
    }

    // Actualizar imágenes si se enviaron nuevas
    if (imagenes.length > 0) {
      await pool.query('DELETE FROM productos_imagenes WHERE id_producto = $1', [id]);
      for (let i = 0; i < imagenes.length; i++) {
        await pool.query(
          'INSERT INTO productos_imagenes (id_producto, url, orden) VALUES ($1, $2, $3)',
          [id, imagenes[i], i + 1]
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

// Ajustar stock
const adjustStock = async (id, delta) => {
  const q = `
    UPDATE productos
    SET cantidad_disponible = GREATEST(0, cantidad_disponible + $1),
        fecha_actualizacion = CURRENT_TIMESTAMP
    WHERE id_producto = $2
    RETURNING *;
  `;
  const { rows } = await pool.query(q, [delta, id]);
  return rows[0];
};

module.exports = {
  createProduct,
  getAll,
  getById,
  update,
  remove,
  adjustStock
};
