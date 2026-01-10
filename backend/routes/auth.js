// routes/auth.js
const express = require('express');
const router = express.Router();
const { registro, login } = require('../controllers/authController');
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const pool = require('../config/db');
const { enviarCorreo } = require("../utils/email");
const { verificarToken } = require('../middlewares/authMiddleware');

// Registro y login
router.post('/registro', registro);
router.post('/login', login);

// Recuperación de contraseña
router.post("/solicitar-recuperacion", async (req, res) => {
  const { correo } = req.body;
  try {
    const userResult = await pool.query(
      "SELECT * FROM usuarios WHERE correo = $1 AND estado = true",
      [correo]
    );

    // Por seguridad, no revelamos si el correo existe o no
    if (userResult.rows.length === 0) {
      return res.json({
        success: true,
        message: "Si el correo está registrado, recibirás un enlace de recuperación."
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expira = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      "UPDATE usuarios SET reset_token = $1, reset_expira = $2 WHERE correo = $3",
      [token, expira, correo]
    );

    const enlace = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Recuperación de Contraseña</h2>
        <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
        <p>Haz clic en el siguiente enlace para crear una nueva contraseña (válido por 15 minutos):</p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${enlace}" 
             style="background-color: #007bff; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 4px; display: inline-block;">
            Restablecer Contraseña
          </a>
        </div>
        <p>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">
          Este es un mensaje automático, por favor no respondas a este correo.
        </p>
      </div>
    `;

    const enviado = await enviarCorreo(correo, "Recupera tu contraseña - Sistema de Inventario", html);

    if (!enviado) {
      await pool.query(
        "UPDATE usuarios SET reset_token = NULL, reset_expira = NULL WHERE correo = $1",
        [correo]
      );
      return res.status(500).json({
        success: false,
        message: "No se pudo enviar el correo. Intenta más tarde."
      });
    }

    return res.json({
      success: true,
      message: "Si el correo está registrado, recibirás un enlace de recuperación."
    });
  } catch (error) {
    console.error("Error en solicitar-recuperacion:", error);
    return res.status(500).json({ success: false, message: "Error del servidor" });
  }
});

router.post("/reset-password", async (req, res) => {
  const { token, nuevaContraseña } = req.body;

  try {
    // Validar fortaleza de contraseña
    if (nuevaContraseña.length < 6) {
      return res.status(400).json({
        success: false,
        message: "La contraseña debe tener al menos 6 caracteres."
      });
    }

    const userResult = await pool.query(
      `SELECT * FROM usuarios 
       WHERE reset_token = $1 AND reset_expira > NOW() AND estado = true`,
      [token]
    );

    if (userResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Enlace inválido o expirado."
      });
    }

    const user = userResult.rows[0];
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(nuevaContraseña, salt);

    await pool.query(
      `UPDATE usuarios 
       SET contraseña = $1, reset_token = NULL, reset_expira = NULL, intentos_fallidos = 0 
       WHERE id_usuario = $2`,
      [hashPassword, user.id_usuario]
    );



    return res.json({
      success: true,
      message: "Contraseña actualizada con éxito. Ya puedes iniciar sesión."
    });
  } catch (error) {
    console.error("Error en reset-password:", error);
    return res.status(500).json({ success: false, message: "Error del servidor" });
  }
});

// Cambiar contraseña (usuario autenticado)
router.put("/change-password", verificarToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.usuario.id_usuario;

  try {
    // 1. Validaciones básicas
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Se requiere la contraseña actual y la nueva."
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "La nueva contraseña debe tener al menos 6 caracteres."
      });
    }

    // 2. Obtener la contraseña actual del usuario desde la BD
    const userResult = await pool.query(
      "SELECT contraseña FROM usuarios WHERE id_usuario = $1",
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Usuario no encontrado."
      });
    }

    const user = userResult.rows[0];

    // 3. Verificar que la contraseña actual sea correcta
    const validPassword = await bcrypt.compare(currentPassword, user.contraseña);
    if (!validPassword) {
      return res.status(400).json({
        success: false,
        message: "La contraseña actual es incorrecta."
      });
    }

    // 4. Encriptar la nueva contraseña
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(newPassword, salt);

    // 5. Actualizar en la base de datos
    await pool.query(
      "UPDATE usuarios SET contraseña = $1 WHERE id_usuario = $2",
      [hashPassword, userId]
    );

    return res.json({
      success: true,
      message: "Contraseña actualizada correctamente."
    });

  } catch (error) {
    console.error("Error en change-password:", error);
    return res.status(500).json({
      success: false,
      message: "Error del servidor al cambiar la contraseña."
    });
  }
});

module.exports = router;