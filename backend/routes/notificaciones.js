const express = require('express');
const router = express.Router();
const NotificacionesController = require('../controllers/notificacionesController');

router.get('/:id_usuario', async (req, res) => {
  try {
    const notis = await NotificacionesController.getNotificaciones(req.params.id_usuario);
    res.json({ success: true, notificaciones: notis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id_usuario/no-leidas', async (req, res) => {
  try {
    const notis = await NotificacionesController.getNotificacionesNoLeidas(req.params.id_usuario);
    res.json({ success: true, notificaciones: notis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id_notificacion/leida/:id_usuario', async (req, res) => {
  try {
    const notificacion = await NotificacionesController.marcarComoLeida(
      req.params.id_notificacion,
      req.params.id_usuario
    );
    res.json({ success: true, notificacion });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id_usuario/marcar-todas', async (req, res) => {
  try {
    const notificaciones = await NotificacionesController.marcarTodasComoLeidas(req.params.id_usuario);
    res.json({ success: true, notificaciones });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/verificar-stock', async (req, res) => {
  try {
    const resultado = await NotificacionesController.verificarStockBajo();
    res.json(resultado);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
