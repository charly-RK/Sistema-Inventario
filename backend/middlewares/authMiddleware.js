const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const verificarToken = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ success: false, message: 'Acceso denegado. Token no proporcionado.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verificar que el usuario aún existe y está activo
    const userResult = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.correo, u.estado, r.nombre as rol_nombre, r.permisos 
       FROM usuarios u 
       INNER JOIN roles r ON u.id_rol = r.id_rol 
       WHERE u.id_usuario = $1`,
      [decoded.id]
    );
    
    if (userResult.rows.length === 0 || !userResult.rows[0].estado) {
      return res.status(401).json({ success: false, message: 'Token inválido o usuario desactivado.' });
    }

    req.usuario = userResult.rows[0];
    req.user = userResult.rows[0]; 
    next();
  } catch (error) {
    console.error('Error en verificación de token:', error);
    return res.status(401).json({ success: false, message: 'Token inválido.' });
  }
};

const verificarRol = (rolesPermitidos) => {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.rol_nombre)) {
      return res.status(403).json({ 
        success: false, 
        message: 'No tienes permisos para realizar esta acción.' 
      });
    }
    next();
  };
};

module.exports = { verificarToken, verificarRol };