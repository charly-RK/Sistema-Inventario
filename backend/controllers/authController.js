const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const registro = async (req, res) => {
  const { nombre, correo, telefono, direccion } = req.body;
  const rawPassword = req.body.contraseña || req.body.contrasena || req.body.password;
  try {
    if (!correo || !rawPassword || !nombre) {
      return res.status(400).json({ success: false, message: 'Nombre, correo y contrasena son obligatorios' });
    }

    const userExist = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
    if (userExist.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Usuario ya registrado' });
    }

    // Obtener el ID del rol "cliente"
    const rolResult = await pool.query('SELECT id_rol FROM roles WHERE nombre = $1', ['cliente']);
    if (rolResult.rows.length === 0) {
      return res.status(500).json({ success: false, message: 'Error de configuracion del sistema' });
    }
    const id_rol = rolResult.rows[0].id_rol;

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(rawPassword, salt);

    const newUser = await pool.query(
      `INSERT INTO usuarios (nombre, correo, contraseña, id_rol, telefono, direccion) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [nombre, correo, hashPassword, id_rol, telefono || null, direccion || null]
    );

    return res.status(201).json({
      success: true,
      message: 'Registro exitoso. Ahora puedes iniciar sesion.',
      usuario: newUser.rows[0],
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return res.status(500).json({ success: false, message: 'Error del servidor' });
  }
};

const login = async (req, res) => {
  const correo = req.body.correo;
  const rawPassword = req.body.contraseña || req.body.contrasena || req.body.password;

  try {
    if (!correo || !rawPassword) {
      return res.status(400).json({ success: false, message: 'Correo y contrasena son obligatorios' });
    }

    // Incluir informacion del rol en la consulta
    const userResult = await pool.query(
      `SELECT u.*, r.nombre as rol_nombre, r.permisos 
       FROM usuarios u 
       INNER JOIN roles r ON u.id_rol = r.id_rol 
       WHERE u.correo = $1`,
      [correo]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Usuario no encontrado' });
    }

    const user = userResult.rows[0];

    // Verificar si el usuario esta activo
    if (!user.estado) {
      return res.status(401).json({
        success: false,
        message: 'Usuario desactivado. Contacta al administrador.'
      });
    }

    // Verificar bloqueo temporal
    if (user.bloqueo_hasta && new Date(user.bloqueo_hasta) > new Date()) {
      const minutosRestantes = Math.ceil((new Date(user.bloqueo_hasta) - new Date()) / 60000);
      return res.status(423).json({
        success: false,
        message: `Demasiados intentos fallidos. Intentalo de nuevo en ${minutosRestantes} minutos.`,
      });
    }

    // Validar contrasena
    const userHash = user.contraseña || user.contrasena;
    const validPass = await bcrypt.compare(rawPassword, userHash);
    if (!validPass) {
      const nuevosIntentos = (user.intentos_fallidos || 0) + 1;

      if (nuevosIntentos >= 5) {
        const bloqueoHasta = new Date(Date.now() + 10 * 60 * 1000); // +10 minutos
        await pool.query(
          'UPDATE usuarios SET intentos_fallidos = $1, bloqueo_hasta = $2 WHERE id_usuario = $3',
          [nuevosIntentos, bloqueoHasta, user.id_usuario]
        );

        return res.status(423).json({
          success: false,
          message: 'Demasiados intentos fallidos. Intentalo de nuevo en 10 minutos.',
        });
      } else {
        await pool.query('UPDATE usuarios SET intentos_fallidos = $1 WHERE id_usuario = $2', [
          nuevosIntentos,
          user.id_usuario,
        ]);
        return res.status(401).json({
          success: false,
          message: `Contrasena incorrecta. Intentos restantes: ${5 - nuevosIntentos}`,
        });
      }
    }

    // Reiniciar intentos fallidos
    await pool.query(
      'UPDATE usuarios SET intentos_fallidos = 0, bloqueo_hasta = NULL WHERE id_usuario = $1',
      [user.id_usuario]
    );

    // Generar token con mas informacion
    const token = jwt.sign(
      {
        id: user.id_usuario,
        rol: user.rol_nombre,
        permisos: user.permisos
      },
      process.env.JWT_SECRET || 'inventario_jwt_secret_key_default_2027',
      { expiresIn: '8h' }
    );

    // Remover contrasena del objeto de respuesta
    const { contraseña: _p1, contrasena: _p2, ...usuarioSinPassword } = user;

    return res.json({
      success: true,
      message: 'Login exitoso',
      token,
      usuario: usuarioSinPassword,
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ success: false, message: 'Error del servidor' });
  }
};

module.exports = { registro, login };