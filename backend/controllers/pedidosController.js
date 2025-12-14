const {
  crearPedidoDesdeCarrito,
  obtenerPedidosUsuario,
  obtenerDetallePedido
} = require('../models/pedidosModel');

// Crear pedido desde el carrito
const crear = async (req, res) => {
  try {
    const { id_usuario, metodo_pago } = req.body;
    const data = await crearPedidoDesdeCarrito(id_usuario, metodo_pago);
    res.json({
      success: true,
      message: 'Pedido creado con éxito',
      pedido: data.pedido,
      factura: data.factura
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Listar pedidos de un usuario
const listar = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const pedidos = await obtenerPedidosUsuario(id_usuario);
    res.json(pedidos);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Obtener detalle de un pedido
const detalle = async (req, res) => {
  try {
    const { id_pedido } = req.params;
    const data = await obtenerDetallePedido(id_pedido);
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = {
  crear,
  listar,
  detalle
};
