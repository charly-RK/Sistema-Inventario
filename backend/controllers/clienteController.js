const clienteModel = require("../models/clienteModel");

// Buscar cliente por cédula o RUC
const buscarPorCedula = async (req, res) => {
  try {
    const { cedula_ruc } = req.params;
    const cliente = await clienteModel.buscarPorCedula(cedula_ruc);
    
    if (!cliente) {
      return res.status(404).json({ message: "Cliente no encontrado" });
    }
    
    res.status(200).json(cliente);
  } catch (error) {
    console.error("Error al buscar cliente:", error);
    res.status(500).json({ message: "Error al buscar cliente" });
  }
};

// Crear nuevo cliente
const crearCliente = async (req, res) => {
  try {
    const { nombres, apellidos, cedula_ruc, direccion, telefono, correo, tipo_cliente } = req.body;

    if (!nombres || !cedula_ruc) {
      return res.status(400).json({ message: "Nombres y cédula/RUC son obligatorios" });
    }

    const nuevoCliente = await clienteModel.crearCliente({
      nombres,
      apellidos,
      cedula_ruc,
      direccion,
      telefono,
      correo,
      tipo_cliente: tipo_cliente || "persona"
    });

    res.status(201).json({
      message: "Cliente creado correctamente",
      cliente: nuevoCliente
    });
  } catch (error) {
    console.error("Error al crear cliente:", error);
    res.status(500).json({ message: "Error al crear cliente", error: error.message });
  }
};

// Listar todos los clientes
const listarClientes = async (req, res) => {
  try {
    const pool = require("../config/db");
    const result = await pool.query("SELECT * FROM clientes ORDER BY fecha_registro DESC");
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error al listar clientes:", error);
    res.status(500).json({ message: "Error al listar clientes" });
  }
};

// Obtener cliente por ID
const obtenerCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = require("../config/db");
    const result = await pool.query("SELECT * FROM clientes WHERE id_cliente = $1", [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Cliente no encontrado" });
    }
    
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Error al obtener cliente:", error);
    res.status(500).json({ message: "Error al obtener cliente" });
  }
};

module.exports = {
  buscarPorCedula,
  crearCliente,
  listarClientes,
  obtenerCliente
};


