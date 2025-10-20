const pool = require('../config/db');

// Crear proveedor
const createProveedor = async ({ nombre, ruc, direccion = null, telefono = null, correo = null, tipo_proveedor = 'nacional' }) => {
  const query = `
    INSERT INTO proveedores (nombre, ruc, direccion, telefono, correo, tipo_proveedor)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [nombre, ruc, direccion, telefono, correo, tipo_proveedor]);
  return rows[0];
};

// Listar todos
const getProveedores = async () => {
  const { rows } = await pool.query('SELECT * FROM proveedores ORDER BY fecha_registro DESC');
  return rows;
};

// Obtener por ID
const getProveedorById = async (id) => {
  const { rows } = await pool.query('SELECT * FROM proveedores WHERE id_proveedor = $1', [id]);
  return rows[0];
};

// Actualizar proveedor
const updateProveedor = async (id, data) => {
  const query = `
    UPDATE proveedores SET
      nombre = COALESCE($2, nombre),
      ruc = COALESCE($3, ruc),
      direccion = COALESCE($4, direccion),
      telefono = COALESCE($5, telefono),
      correo = COALESCE($6, correo),
      estado = COALESCE($7, estado),
      tipo_proveedor = COALESCE($8, tipo_proveedor)
    WHERE id_proveedor = $1
    RETURNING *;
  `;

  // Convertir "activo"/"inactivo" a boolean
  let estadoBoolean = null;
  if (typeof data.estado !== 'undefined') {
    if (data.estado === 'activo') estadoBoolean = true;
    else if (data.estado === 'inactivo') estadoBoolean = false;
  }

  const values = [
    id,
    data.nombre ?? null,
    data.ruc ?? null,
    data.direccion ?? null,
    data.telefono ?? null,
    data.correo ?? null,
    estadoBoolean,
    data.tipo_proveedor ?? null
  ];

  const { rows } = await pool.query(query, values);
  return rows[0];
};

// Eliminar proveedor
const deleteProveedor = async (id) => {
  const result = await pool.query('DELETE FROM proveedores WHERE id_proveedor = $1', [id]);
  return result.rowCount > 0;
};

module.exports = {
  createProveedor,
  getProveedores,
  getProveedorById,
  updateProveedor,
  deleteProveedor,
};
