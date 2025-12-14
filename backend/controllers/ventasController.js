const ventasModel = require('../models/ventasModel');

// Registrar nueva venta
const crearVenta = async (req, res) => {
  try {
    const {
      clienteData,
      id_usuario_vendedor,
      detalles,
      metodo_pago = 'efectivo',
      observaciones = '',
      credito = null
    } = req.body;

    // Validaciones básicas
    if (!clienteData || !id_usuario_vendedor || !Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Datos incompletos o inválidos. Se requieren clienteData, id_usuario_vendedor y detalles.'
      });
    }

    // Validar datos del cliente
    if (!clienteData.cedula_ruc || !clienteData.nombres) {
      return res.status(400).json({
        success: false,
        error: 'Datos del cliente incompletos. Se requieren cedula_ruc y nombres.'
      });
    }

    // Validar detalles de productos
    for (const [index, detalle] of detalles.entries()) {
      if (!detalle.id_producto || !detalle.cantidad || !detalle.precio_unitario || !detalle.id_bodega) {
        return res.status(400).json({
          success: false,
          error: `Detalle en posición ${index + 1} incompleto. Se requieren id_producto, cantidad, precio_unitario e id_bodega.`
        });
      }

      if (detalle.cantidad <= 0) {
        return res.status(400).json({
          success: false,
          error: `La cantidad debe ser mayor a 0 en el detalle ${index + 1}.`
        });
      }
    }

    // Validar crédito si el método de pago es crédito
    if (metodo_pago === 'credito') {
      if (!credito || !credito.numero_cuotas || !credito.fecha_vencimiento) {
        return res.status(400).json({
          success: false,
          error: 'Para ventas a crédito se requieren numero_cuotas y fecha_vencimiento.'
        });
      }

      if (credito.numero_cuotas <= 0) {
        return res.status(400).json({
          success: false,
          error: 'El número de cuotas debe ser mayor a 0.'
        });
      }
    }

    const resultado = await ventasModel.registrarVenta(
      clienteData,
      id_usuario_vendedor,
      detalles,
      metodo_pago,
      observaciones,
      credito
    );

    res.status(201).json({
      success: true,
      message: 'Venta registrada exitosamente',
      data: resultado
    });

  } catch (error) {
    console.error('Error en crearVenta:', error.message);

    // Manejar errores específicos
    if (error.message.includes('Stock insuficiente')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }

    if (error.message.includes('bodega de origen')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al registrar la venta',
      detalle: error.message
    });
  }
};

// Buscar cliente/empleado por cédula/RUC
const buscarCliente = async (req, res) => {
  try {
    const { cedula_ruc } = req.query;

    if (!cedula_ruc) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere el parámetro cedula_ruc'
      });
    }

    const resultado = await ventasModel.buscarCliente(cedula_ruc);

    // Si encontrado, incluir información de descuento si es empleado
    if (resultado.encontrado && resultado.es_empleado && resultado.rol) {
      resultado.descuento_info = ventasModel.calcularDescuento(resultado.rol, 100); // Ejemplo con 100
    }

    res.json({
      success: true,
      data: resultado
    });

  } catch (error) {
    console.error('Error en buscarCliente:', error);
    res.status(500).json({
      success: false,
      error: 'Error al buscar cliente',
      detalle: error.message
    });
  }
};

// Listar todas las ventas
const listarVentas = async (req, res) => {
  try {
    const { id_cliente, fecha_inicio, fecha_fin, metodo_pago, estado } = req.query;

    let ventas = await ventasModel.obtenerVentas();

    // Filtros opcionales
    if (id_cliente) {
      ventas = ventas.filter(venta => venta.id_cliente === parseInt(id_cliente));
    }

    if (metodo_pago) {
      ventas = ventas.filter(venta => venta.metodo_pago === metodo_pago);
    }

    if (estado) {
      ventas = ventas.filter(venta => venta.estado === estado);
    }

    if (fecha_inicio && fecha_fin) {
      const inicio = new Date(fecha_inicio);
      const fin = new Date(fecha_fin);
      fin.setHours(23, 59, 59, 999); // Hasta el final del día

      ventas = ventas.filter(venta => {
        const fechaVenta = new Date(venta.fecha_emision);
        return fechaVenta >= inicio && fechaVenta <= fin;
      });
    }

    res.json({
      success: true,
      data: ventas,
      total: ventas.length,
      filtros: {
        id_cliente: id_cliente || 'todos',
        metodo_pago: metodo_pago || 'todos',
        estado: estado || 'todos',
        fecha_inicio: fecha_inicio || 'todas',
        fecha_fin: fecha_fin || 'todas'
      }
    });

  } catch (error) {
    console.error('Error en listarVentas:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener las ventas',
      detalle: error.message
    });
  }
};

// Obtener detalle de una venta específica
const detalleVenta = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'ID de venta inválido'
      });
    }

    const detalle = await ventasModel.obtenerDetalleVenta(parseInt(id));

    res.json({
      success: true,
      data: detalle
    });

  } catch (error) {
    console.error('Error en detalleVenta:', error);

    if (error.message === 'Venta no encontrada') {
      return res.status(404).json({
        success: false,
        error: 'Venta no encontrada'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error al obtener detalles de la venta',
      detalle: error.message
    });
  }
};

// Anular una venta
const anularVenta = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_usuario, motivo } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'ID de venta inválido'
      });
    }

    if (!id_usuario || !motivo) {
      return res.status(400).json({
        success: false,
        error: 'Se requieren id_usuario y motivo para anular la venta'
      });
    }

    if (motivo.length < 5) {
      return res.status(400).json({
        success: false,
        error: 'El motivo debe tener al menos 5 caracteres'
      });
    }

    const resultado = await ventasModel.anularVenta(
      parseInt(id),
      parseInt(id_usuario),
      motivo
    );

    res.json({
      success: true,
      message: resultado.message,
      data: { id_venta: parseInt(id) }
    });

  } catch (error) {
    console.error('Error en anularVenta:', error);

    if (error.message === 'Venta no encontrada') {
      return res.status(404).json({
        success: false,
        error: 'Venta no encontrada'
      });
    }

    if (error.message === 'La venta ya está anulada') {
      return res.status(400).json({
        success: false,
        error: 'La venta ya está anulada'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error al anular la venta',
      detalle: error.message
    });
  }
};

// Obtener ventas por cliente
const ventasPorCliente = async (req, res) => {
  try {
    const { id_cliente } = req.params;

    if (!id_cliente || isNaN(id_cliente)) {
      return res.status(400).json({
        success: false,
        error: 'ID de cliente inválido'
      });
    }

    const ventas = await ventasModel.obtenerVentasPorCliente(parseInt(id_cliente));

    res.json({
      success: true,
      data: ventas,
      total: ventas.length,
      id_cliente: parseInt(id_cliente)
    });

  } catch (error) {
    console.error('Error en ventasPorCliente:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener ventas del cliente',
      detalle: error.message
    });
  }
};

// Calcular descuento (endpoint de utilidad)
const calcularDescuento = async (req, res) => {
  try {
    const { rol, total } = req.body;

    if (!rol || total === undefined || total === null) {
      return res.status(400).json({
        success: false,
        error: 'Se requieren rol y total para calcular el descuento'
      });
    }

    if (isNaN(total) || total < 0) {
      return res.status(400).json({
        success: false,
        error: 'El total debe ser un número válido mayor o igual a 0'
      });
    }

    const descuentoInfo = ventasModel.calcularDescuento(rol, parseFloat(total));

    res.json({
      success: true,
      data: descuentoInfo
    });

  } catch (error) {
    console.error('Error en calcularDescuento:', error);
    res.status(500).json({
      success: false,
      error: 'Error al calcular descuento',
      detalle: error.message
    });
  }
};

// Vincular usuario a cliente
const vincularUsuarioACliente = async (req, res) => {
  try {
    const { id_usuario, datosCliente } = req.body;

    if (!id_usuario || !datosCliente) {
      return res.status(400).json({
        success: false,
        error: 'Se requieren id_usuario y datosCliente'
      });
    }

    const resultado = await ventasModel.vincularUsuarioACliente(
      parseInt(id_usuario),
      datosCliente
    );

    res.json({
      success: true,
      message: resultado.mensaje,
      data: { id_cliente: resultado.id_cliente }
    });

  } catch (error) {
    console.error('Error en vincularUsuarioACliente:', error);

    if (error.message === 'Usuario no encontrado') {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error al vincular usuario a cliente',
      detalle: error.message
    });
  }
};

// Estadísticas de ventas
const estadisticasVentas = async (req, res) => {
  try {
    const { periodo = 'mes' } = req.query; // 'dia', 'semana', 'mes', 'año'

    // Aquí puedes implementar lógica más compleja según tus necesidades
    const ventas = await ventasModel.obtenerVentas();

    const estadisticas = {
      total_ventas: ventas.length,
      ventas_hoy: ventas.filter(v => {
        const hoy = new Date().toDateString();
        const fechaVenta = new Date(v.fecha_emision).toDateString();
        return fechaVenta === hoy;
      }).length,
      ventas_mes: ventas.filter(v => {
        const mesActual = new Date().getMonth();
        const añoActual = new Date().getFullYear();
        const fechaVenta = new Date(v.fecha_emision);
        return fechaVenta.getMonth() === mesActual && fechaVenta.getFullYear() === añoActual;
      }).length,
      total_recaudado: ventas.reduce((sum, v) => sum + parseFloat(v.total), 0),
      metodo_pago: {
        efectivo: ventas.filter(v => v.metodo_pago === 'efectivo').length,
        tarjeta: ventas.filter(v => v.metodo_pago === 'tarjeta').length,
        transferencia: ventas.filter(v => v.metodo_pago === 'transferencia').length,
        credito: ventas.filter(v => v.metodo_pago === 'credito').length
      },
      estado_ventas: {
        emitidas: ventas.filter(v => v.estado === 'emitida').length,
        anuladas: ventas.filter(v => v.estado === 'anulada').length,
        pagadas: ventas.filter(v => v.estado === 'pagada').length
      },
      ventas_empleados: ventas.filter(v => v.cliente && v.cliente.es_empleado).length,
      descuentos_aplicados: ventas.filter(v => v.cliente && v.cliente.es_empleado).length
    };

    res.json({
      success: true,
      data: estadisticas,
      periodo: periodo
    });

  } catch (error) {
    console.error('Error en estadisticasVentas:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas de ventas',
      detalle: error.message
    });
  }
};

// Obtener ventas a crédito pendientes
const ventasCreditoPendientes = async (req, res) => {
  try {
    const ventas = await ventasModel.obtenerVentas();

    const ventasCredito = ventas.filter(venta =>
      venta.metodo_pago === 'credito' &&
      venta.estado === 'emitida'
    );

    res.json({
      success: true,
      data: ventasCredito,
      total: ventasCredito.length,
      total_pendiente: ventasCredito.reduce((sum, v) => sum + parseFloat(v.total), 0)
    });

  } catch (error) {
    console.error('Error en ventasCreditoPendientes:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener ventas a crédito pendientes',
      detalle: error.message
    });
  }
};

// Actualizar venta
const actualizarVenta = async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, error: 'ID de venta inválido' });
    }

    const ventaActualizada = await ventasModel.actualizarVenta(parseInt(id), datos);

    res.json({
      success: true,
      message: 'Venta actualizada correctamente',
      data: ventaActualizada
    });
  } catch (error) {
    console.error('Error en actualizarVenta:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar la venta',
      detalle: error.message
    });
  }
};

// Devolver venta (parcial)
const devolverVenta = async (req, res) => {
  try {
    const { id } = req.params;
    const { items, motivo, id_usuario } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, error: 'ID de venta inválido' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Debe especificar los productos a devolver' });
    }

    if (!motivo) {
      return res.status(400).json({ success: false, error: 'Debe especificar un motivo' });
    }

    const resultado = await ventasModel.devolverVenta(parseInt(id), items, motivo, id_usuario);

    res.json({
      success: true,
      message: 'Devolución procesada correctamente',
      data: resultado
    });
  } catch (error) {
    console.error('Error en devolverVenta:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar la devolución',
      detalle: error.message
    });
  }
};

module.exports = {
  crearVenta,
  buscarCliente,
  listarVentas,
  detalleVenta,
  anularVenta,
  ventasPorCliente,
  calcularDescuento,
  vincularUsuarioACliente,
  estadisticasVentas,
  ventasCreditoPendientes
};
module.exports = {
  crearVenta,
  buscarCliente,
  listarVentas,
  detalleVenta,
  anularVenta,
  ventasPorCliente,
  calcularDescuento,
  vincularUsuarioACliente,
  estadisticasVentas,
  ventasCreditoPendientes,
  actualizarVenta,
  devolverVenta
};
