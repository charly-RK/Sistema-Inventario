const express = require('express');
const router = express.Router();
const reportesController = require('../controllers/reportesController');

router.get('/ventas', reportesController.reporteVentas);
router.get('/stock-bajo', reportesController.reporteStockBajo);
router.get('/movimientos', reportesController.reporteMovimientos);

module.exports = router;


