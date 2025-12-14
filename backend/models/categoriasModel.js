const pool = require('../config/db');

const createCategory = async ({ nombre, descripcion }) => {
  const { rows } = await pool.query(
    `INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING *`,
    [nombre, descripcion]
  );
  return rows[0];
};

const getAllCategories = async () => {
  const { rows } = await pool.query('SELECT * FROM categorias ORDER BY nombre ASC');
  return rows;
};

const getCategoryById = async (id) => {
  const { rows } = await pool.query('SELECT * FROM categorias WHERE id_categoria = $1', [id]);
  return rows[0];
};

const updateCategory = async (id, fields) => {
  const q = `
    UPDATE categorias SET
      nombre = COALESCE($2, nombre),
      descripcion = COALESCE($3, descripcion)
    WHERE id_categoria = $1
    RETURNING *;
  `;
  const vals = [id, fields.nombre ?? null, fields.descripcion ?? null];
  const { rows } = await pool.query(q, vals);
  return rows[0];
};

const removeCategory = async (id) => {
  const res = await pool.query('DELETE FROM categorias WHERE id_categoria = $1', [id]);
  return res.rowCount > 0;
};

const getProductsByCategory = async (id_categoria) => {
  const { rows } = await pool.query(
    `SELECT p.*
     FROM productos p
     JOIN productos_categorias pc ON p.id_producto = pc.id_producto
     WHERE pc.id_categoria = $1
     ORDER BY p.nombre ASC`,
    [id_categoria]
  );
  return rows;
};


module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  removeCategory,
  getProductsByCategory
};
