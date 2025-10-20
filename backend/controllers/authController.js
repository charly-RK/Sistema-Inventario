const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const registro = async (req, res) => {
  const { nombre, correo, contraseña } = req.body;
  try {
    const userExist = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
    if (userExist.rows.length > 0) {
      console.log(`Intento de registro con correo ya existente: ${correo}`);
      return res.json({ success: false, message: 'Usuario ya registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(contraseña, salt);

    const newUser = await pool.query(
      'INSERT INTO usuarios (nombre, correo, contraseña, tipo_usuario) VALUES ($1,$2,$3,$4) RETURNING *',
      [nombre, correo, hashPassword, 'cliente']
    );

    console.log(`Usuario registrado: ${newUser.rows[0].correo} (ID: ${newUser.rows[0].id_usuario})`);

    return res.json({
      success: true,
      message: 'Registro exitoso. Ahora puedes iniciar sesión.',
      usuario: newUser.rows[0],
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return res.json({ success: false, message: 'Error del servidor' });
  }
};

const login = async (req, res) => {
  const { correo, contraseña } = req.body;
  try {
    const user = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);

    if (user.rows.length === 0) {
      console.log(`Intento de login con usuario no encontrado: ${correo}`);
      return res.json({ success: false, message: 'Usuario no encontrado' }); 
    }

    const validPass = await bcrypt.compare(contraseña, user.rows[0].contraseña);
    if (!validPass) {
      console.log(`Contraseña incorrecta para usuario: ${correo}`);
      return res.json({ success: false, message: 'Contraseña incorrecta' });
    }

    const token = jwt.sign(
      { id: user.rows[0].id_usuario },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log(`Login exitoso: ${correo} (ID: ${user.rows[0].id_usuario})`);

    return res.json({
      success: true,
      message: 'Login exitoso',
      token,
      usuario: user.rows[0],
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.json({ success: false, message: 'Error del servidor' });
  }
};

module.exports = { registro, login };



/*const registro = async (req, res) => {
  const { nombre, correo, contraseña } = req.body;
  try {
    const userExist = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
    if (userExist.rows.length > 0) {
      return res.json({ success: false, message: 'Usuario ya registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(contraseña, salt);

    const newUser = await pool.query(
      'INSERT INTO usuarios (nombre, correo, contraseña, tipo_usuario) VALUES ($1,$2,$3,$4) RETURNING *',
      [nombre, correo, hashPassword, 'cliente']
    );

    const token = jwt.sign(
      { id: newUser.rows[0].id_usuario },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      success: true,
      message: 'Registro exitoso',
      token,
      usuario: newUser.rows[0],
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return res.json({ success: false, message: 'Error del servidor' });
  }
};*/
