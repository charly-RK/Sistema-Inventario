const pool = require('../config/db');
const bcrypt = require('bcrypt');

const obtenerCantidadAdmins = async () => {
  const result = await pool.query(
    `SELECT COUNT(*) 
     FROM usuarios u 
     INNER JOIN roles r ON u.id_rol = r.id_rol 
     WHERE r.nombre = 'administrador'`
  );
  return parseInt(result.rows[0].count, 10);
};

// Listar todos los usuarios
const listarUsuarios = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.correo, u.fecha_registro, u.estado,
              r.nombre as rol_nombre, r.id_rol
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       ORDER BY u.fecha_registro DESC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({
      message: 'Ocurrió un error al intentar listar los usuarios. Intente nuevamente.'
    });
  }
};

// Obtener un usuario por ID
const obtenerUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.correo, u.fecha_registro, u.estado,
              u.telefono, u.direccion, u.modo_oscuro,
              r.nombre as rol_nombre, r.id_rol, r.permisos
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_usuario = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      message: 'Hubo un problema al buscar el usuario. Intente más tarde.'
    });
  }
};

// Crear nuevo usuario
const crearUsuario = async (req, res) => {
  try {
    const { nombre, correo, contraseña, id_rol, telefono, direccion } = req.body;

    if (!nombre || !correo || !contraseña || !id_rol) {
      return res.status(400).json({
        message: 'Nombre, correo, contraseña y rol son obligatorios'
      });
    }

    // Verificar si el correo ya existe
    const userExist = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
    if (userExist.rows.length > 0) {
      return res.status(400).json({ message: 'El correo ya está registrado' });
    }

    // Verificar si el rol existe
    const rolExist = await pool.query('SELECT * FROM roles WHERE id_rol = $1', [id_rol]);
    if (rolExist.rows.length === 0) {
      return res.status(400).json({ message: 'El rol especificado no existe' });
    }

    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(contraseña, salt);

    // Crear usuario
    const result = await pool.query(
      `INSERT INTO usuarios (nombre, correo, contraseña, id_rol, telefono, direccion) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id_usuario, nombre, correo, fecha_registro, estado, telefono, direccion`,
      [nombre, correo, hashPassword, id_rol, telefono || null, direccion || null]
    );

    // Obtener información completa del usuario con el rol
    const usuarioCompleto = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.correo, u.fecha_registro, u.estado,
              r.nombre as rol_nombre, r.id_rol
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_usuario = $1`,
      [result.rows[0].id_usuario]
    );

    res.status(201).json({
      message: 'Usuario creado correctamente',
      usuario: usuarioCompleto.rows[0]
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({
      message: 'Ocurrió un error al crear el usuario.',
      detalle: error.message
    });
  }
};

// Actualizar usuario
const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, id_rol, estado, telefono, direccion } = req.body;

    // Verificar si el usuario existe
    const userResult = await pool.query(
      `SELECT u.id_rol, r.nombre as rol_nombre 
       FROM usuarios u 
       INNER JOIN roles r ON u.id_rol = r.id_rol 
       WHERE u.id_usuario = $1`,
      [id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const rolActual = userResult.rows[0].rol_nombre;

    // Validar que no se elimine el único administrador
    if (id_rol && rolActual === "administrador") {
      const nuevoRol = await pool.query('SELECT nombre FROM roles WHERE id_rol = $1', [id_rol]);

      if (nuevoRol.rows.length > 0 && nuevoRol.rows[0].nombre !== "administrador") {
        const admins = await obtenerCantidadAdmins();
        if (admins <= 1) {
          return res.status(400).json({
            message: "No se puede cambiar el rol. Debe existir al menos un administrador en el sistema."
          });
        }
      }
    }

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (nombre) {
      updates.push(`nombre = $${paramCount++}`);
      values.push(nombre);
    }
    if (correo) {
      updates.push(`correo = $${paramCount++}`);
      values.push(correo);
    }
    if (id_rol) {
      updates.push(`id_rol = $${paramCount++}`);
      values.push(id_rol);
    }
    if (estado !== undefined) {
      updates.push(`estado = $${paramCount++}`);
      values.push(estado);
    }
    if (telefono !== undefined) {
      updates.push(`telefono = $${paramCount++}`);
      values.push(telefono);
    }
    if (direccion !== undefined) {
      updates.push(`direccion = $${paramCount++}`);
      values.push(direccion);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No hay campos para actualizar' });
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE usuarios 
       SET ${updates.join(', ')} 
       WHERE id_usuario = $${paramCount}
       RETURNING id_usuario, nombre, correo, fecha_registro, estado, telefono, direccion`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Obtener información completa del usuario actualizado
    const usuarioActualizado = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.correo, u.fecha_registro, u.estado,
              r.nombre as rol_nombre, r.id_rol
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.id_usuario = $1`,
      [id]
    );

    res.status(200).json({
      message: 'Usuario actualizado correctamente',
      usuario: usuarioActualizado.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({
      message: 'Error inesperado al actualizar el usuario. Por favor intente nuevamente.'
    });
  }
};

// Eliminar usuario
const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener rol del usuario a eliminar
    const userResult = await pool.query(
      `SELECT r.nombre as rol_nombre 
       FROM usuarios u 
       INNER JOIN roles r ON u.id_rol = r.id_rol 
       WHERE u.id_usuario = $1`,
      [id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const rol = userResult.rows[0].rol_nombre;

    // Si es admin, verificar si es el único
    if (rol === "administrador") {
      const admins = await obtenerCantidadAdmins();
      if (admins <= 1) {
        return res.status(400).json({
          message: "No puedes eliminar al único administrador del sistema."
        });
      }
    }

    // Proceder a eliminar
    await pool.query("DELETE FROM usuarios WHERE id_usuario = $1", [id]);

    res.status(200).json({ message: "Usuario eliminado correctamente" });

  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({
      message: "Error inesperado al eliminar el usuario. Intente otra vez."
    });
  }
};

// Obtener todos los roles disponibles
const obtenerRoles = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id_rol, nombre, descripcion FROM roles ORDER BY nombre'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({
      message: 'Error al obtener los roles'
    });
  }
};

// Generar contraseña aleatoria
const generarContraseña = () => {
  const longitud = 12;
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let contraseña = '';
  for (let i = 0; i < longitud; i++) {
    contraseña += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return contraseña;
};

// Obtener actividad reciente del usuario
const obtenerActividadUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
         'venta' as tipo,
         fv.fecha_emision as fecha,
         CONCAT('Venta registrada #', fv.id_factura_venta, ' - Total: $', fv.total) as descripcion
       FROM facturas_ventas fv
       WHERE fv.id_usuario = $1
       UNION ALL
       SELECT 
         'movimiento' as tipo,
         mi.fecha as fecha,
         CONCAT('Movimiento: ', mi.tipo_movimiento, ' - ', p.nombre, ' (', mi.cantidad, ')') as descripcion
       FROM movimientos_inventario mi
       JOIN productos p ON mi.id_producto = p.id_producto
       WHERE mi.id_usuario = $1
       ORDER BY fecha DESC
       LIMIT 10`,
      [id]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error al obtener actividad:', error);
    res.status(500).json({ message: 'Error al obtener la actividad del usuario' });
  }
};

module.exports = {
  listarUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  obtenerRoles,
  generarContraseña,
  obtenerActividadUsuario
};