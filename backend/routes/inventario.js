const express = require('express');
const router = express.Router();
const inventarioController = require('../controllers/inventarioController');

router.get('/datos', inventarioController.obtenerDatosInventario);

module.exports = router;


