const comprasModel = require('../models/comprasModel');

// Crear factura de compra completa con bodega
const crearCompra = async (req, res) => {
  try {
    const { id_proveedor, id_usuario, detalles, id_bodega_destino } = req.body;

    if (!id_proveedor || !id_usuario || !Array.isArray(detalles) || detalles.length === 0) {
      return res.status(400).json({ error: 'Datos incompletos o inv谩lidos' });
    }

    // Validar que todos los detalles tengan los campos requeridos
    for (const [index, detalle] of detalles.entries()) {
      if (!detalle.id_producto || !detalle.cantidad || !detalle.precio_unitario) {
        return res.status(400).json({ 
          error: `Detalle en posici贸n ${index + 1} incompleto. Se requieren id_producto, cantidad y precio_unitario.` 
        });
      }
      
      // El c贸digo_proveedor es opcional, pero recomendamos incluirlo
      if (!detalle.codigo_proveedor) {
        console.warn(`Advertencia: Producto ${detalle.id_producto} sin c贸digo_proveedor. Se recomienda incluir el c贸digo del proveedor.`);
      }
    }

    const resultado = await comprasModel.registrarCompra(
      id_proveedor, 
      id_usuario, 
      detalles, 
      id_bodega_destino
    );
    
    res.status(201).json({ 
      message: 'Compra registrada exitosamente', 
      data: resultado 
    });
  } catch (error) {
    console.error('Error en crearCompra:', error.message);
    res.status(500).json({ 
      error: 'Error interno del servidor', 
      detalle: error.message 
    });
  }
};

// Obtener bodegas disponibles
const obtenerBodegas = async (req, res) => {
  try {
    const bodegas = await comprasModel.obtenerBodegas();
    res.json({
      success: true,
      data: bodegas
    });
  } catch (error) {
    console.error('Error en obtenerBodegas:', error);
    res.status(500).json({ 
      error: 'Error al obtener bodegas',
      detalle: error.message 
    });
  }
};

// Obtener precio de compra hist贸rico
const obtenerPrecioCompra = async (req, res) => {
  try {
    const { id_producto, id_proveedor } = req.query;
    
    if (!id_producto || !id_proveedor) {
      return res.status(400).json({ 
        error: 'Se requieren id_producto e id_proveedor' 
      });
    }

    const precioCompra = await comprasModel.obtenerPrecioCompraProveedor(
      parseInt(id_producto), 
      parseInt(id_proveedor)
    );
    
    res.json({
      success: true,
      data: precioCompra
    });
  } catch (error) {
    console.error('Error en obtenerPrecioCompra:', error);
    res.status(500).json({ 
      error: 'Error al obtener precio de compra',
      detalle: error.message 
    });
  }
};

// Obtener productos por proveedor (incluye c贸digos de proveedor)
const obtenerProductosPorProveedor = async (req, res) => {
  try {
    const { id_proveedor } = req.query;
    
    if (!id_proveedor) {
      return res.status(400).json({ 
        error: 'Se requiere id_proveedor' 
      });
    }

    const productos = await comprasModel.obtenerProductosPorProveedor(
      parseInt(id_proveedor)
    );
    
    res.json({
      success: true,
      data: productos
    });
  } catch (error) {
    console.error('Error en obtenerProductosPorProveedor:', error);
    res.status(500).json({ 
      error: 'Error al obtener productos del proveedor',
      detalle: error.message 
    });
  }
};

// Listar facturas
const listarFacturas = async (req, res) => {
  try {
    const { id_proveedor } = req.query;
    
    let facturas;
    if (id_proveedor) {
      facturas = await comprasModel.obtenerFacturasPorProveedor(id_proveedor);
    } else {
      facturas = await comprasModel.obtenerFacturas();
    }
    
    res.json({
      success: true,
      data: facturas,
      total: facturas.length
    });
  } catch (error) {
    console.error('Error en listarFacturas:', error);
    res.status(500).json({ 
      error: 'Error al obtener facturas',
      detalle: error.message 
    });
  }
};

// Obtener detalle de una factura
const detalleFactura = async (req, res) => {
  try {
    const { id } = req.params;
    const detalle = await comprasModel.obtenerDetalleFactura(id);
    
    res.json({
      success: true,
      data: detalle
    });
  } catch (error) {
    console.error('Error en detalleFactura:', error);
    
    if (error.message === 'Factura no encontrada') {
      return res.status(404).json({ 
        error: 'Factura no encontrada' 
      });
    }
    
    res.status(500).json({ 
      error: 'Error al obtener detalles de la factura',
      detalle: error.message 
    });
  }
};

// Nueva funci贸n para obtener estad铆sticas de compras
const estadisticasCompras = async (req, res) => {
  try {
    const { mes, a帽o } = req.query;
    
  
    
    res.json({
      success: true,
      data: {
        mensaje: 'Estad铆sticas de compras - funcionalidad en desarrollo'
      }
    });
  } catch (error) {
    console.error('Error en estadisticasCompras:', error);
    res.status(500).json({ 
      error: 'Error al obtener estad铆sticas',
      detalle: error.message 
    });
  }
};

module.exports = {
  crearCompra,
  obtenerBodegas,
  obtenerPrecioCompra,
  obtenerProductosPorProveedor,
  listarFacturas,
  detalleFactura,
  estadisticasCompras
};
// Actualizar compra
const actualizarCompra = async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, error: 'ID de compra inv醠ido' });
    }

    const compraActualizada = await comprasModel.actualizarCompra(parseInt(id), datos);

    res.json({
      success: true,
      message: 'Compra actualizada correctamente',
      data: compraActualizada
    });
  } catch (error) {
    console.error('Error en actualizarCompra:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar la compra',
      detalle: error.message
    });
  }
};

// Devolver compra (parcial)
const devolverCompra = async (req, res) => {
  try {
    const { id } = req.params;
    const { items, motivo, id_usuario } = req.body;

    if (!id || isNaN(id)) {
      return res.status(400).json({ success: false, error: 'ID de compra inv醠ido' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Debe especificar los productos a devolver' });
    }

    if (!motivo) {
      return res.status(400).json({ success: false, error: 'Debe especificar un motivo' });
    }

    const resultado = await comprasModel.devolverCompra(parseInt(id), items, motivo, id_usuario);

    res.json({
      success: true,
      message: 'Devoluci髇 procesada correctamente',
      data: resultado
    });
  } catch (error) {
    console.error('Error en devolverCompra:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar la devoluci髇',
      detalle: error.message
    });
  }
};

module.exports = {
  crearCompra,
  obtenerBodegas,
  obtenerPrecioCompra,
  obtenerProductosPorProveedor,
  listarFacturas,
  detalleFactura,
  estadisticasCompras,
  actualizarCompra,
  devolverCompra
};
