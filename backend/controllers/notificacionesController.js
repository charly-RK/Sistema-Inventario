const pool = require('../config/db');

const crearNotificacion = async (id_usuario, mensaje, tipo = 'info') => {
  try {
    const { rows } = await pool.query(
      `INSERT INTO notificaciones (id_usuario, mensaje, tipo)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [id_usuario, mensaje, tipo]
    );
    return rows[0];
  } catch (error) {
    console.error('Error al crear notificación:', error.message);
    throw error;
  }
};

// Obtener notificaciones de un usuario
const getNotificaciones = async (id_usuario) => {
  const { rows } = await pool.query(
    `SELECT * FROM notificaciones WHERE id_usuario = $1 ORDER BY fecha DESC LIMIT 50`,
    [id_usuario]
  );
  return rows;
};

// Obtener notificaciones no leídas de un usuario
const getNotificacionesNoLeidas = async (id_usuario) => {
  const { rows } = await pool.query(
    `SELECT * FROM notificaciones 
     WHERE id_usuario = $1 AND leida = false 
     ORDER BY fecha DESC`,
    [id_usuario]
  );
  return rows;
};

// Marcar notificación como leída
const marcarComoLeida = async (id_notificacion, id_usuario) => {
  const { rows } = await pool.query(
    `UPDATE notificaciones 
     SET leida = true 
     WHERE id_notificacion = $1 AND id_usuario = $2
     RETURNING *`,
    [id_notificacion, id_usuario]
  );
  return rows[0];
};

// Marcar todas las notificaciones como leídas
const marcarTodasComoLeidas = async (id_usuario) => {
  const { rows } = await pool.query(
    `UPDATE notificaciones 
     SET leida = true 
     WHERE id_usuario = $1 AND leida = false
     RETURNING *`,
    [id_usuario]
  );
  return rows;
};

// Verificar productos con stock bajo y crear notificaciones para administradores
const verificarStockBajo = async () => {
  try {
    // Obtener el ID del rol administrador
    const rolAdmin = await pool.query("SELECT id_rol FROM roles WHERE nombre = 'administrador'");
    
    if (rolAdmin.rows.length === 0) {
      console.log('No se encontró el rol de administrador');
      return { success: false, message: 'Rol administrador no configurado' };
    }

    const idRolAdmin = rolAdmin.rows[0].id_rol;

    // Obtener todos los administradores
    const admins = await pool.query(
      `SELECT id_usuario FROM usuarios WHERE id_rol = $1 AND estado = true`,
      [idRolAdmin]
    );

    // Obtener productos con stock bajo
    const productosStockBajo = await pool.query(
      `SELECT id_producto, nombre, cantidad_disponible, stock_minimo 
       FROM productos 
       WHERE cantidad_disponible <= stock_minimo AND cantidad_disponible > 0`
    );

    let notificacionesCreadas = 0;

    // Crear notificaciones 
    for (const admin of admins.rows) {
      for (const producto of productosStockBajo.rows) {
        // Verificar si ya existe una notificación 
        const notificacionExistente = await pool.query(
          `SELECT * FROM notificaciones 
           WHERE id_usuario = $1 
           AND mensaje LIKE $2 
           AND fecha > NOW() - INTERVAL '24 hours'`,
          [admin.id_usuario, `%${producto.nombre}%`]
        );

        if (notificacionExistente.rows.length === 0) {
          await crearNotificacion(
            admin.id_usuario,
            `Producto "${producto.nombre}" tiene stock bajo: ${producto.cantidad_disponible} unidades (mínimo: ${producto.stock_minimo})`,
            'warning'
          );
          notificacionesCreadas++;
        }
      }
    }

    return { 
      success: true, 
      productosBajos: productosStockBajo.rows.length,
      notificacionesCreadas 
    };
  } catch (error) {
    console.error('Error al verificar stock bajo:', error);
    throw error;
  }
};

module.exports = {
  crearNotificacion,
  getNotificaciones,
  getNotificacionesNoLeidas,
  marcarComoLeida,
  marcarTodasComoLeidas,
  verificarStockBajo
};
