// models/clienteModel.js
const pool = require("../config/db");

// Buscar cliente por cédula o RUC
const buscarPorCedula = async (cedula_ruc) => {
  const result = await pool.query(
    "SELECT * FROM clientes WHERE cedula_ruc = $1",
    [cedula_ruc]
  );
  return result.rows[0];
};

// Crear cliente nuevo
const crearCliente = async (cliente) => {
  const result = await pool.query(
    `INSERT INTO clientes (nombres, apellidos, cedula_ruc, direccion, telefono, correo, tipo_cliente)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id_cliente`,
    [
      cliente.nombres,
      cliente.apellidos,
      cliente.cedula_ruc,
      cliente.direccion,
      cliente.telefono,
      cliente.correo,
      cliente.tipo_cliente
    ]
  );
  return result.rows[0];
};

module.exports = { buscarPorCedula, crearCliente };
