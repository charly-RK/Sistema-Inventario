const pool = require('../config/db');

// Generar número de factura único
const generarNumeroFactura = async () => {
  try {
    // Obtener el último número de factura
    const result = await pool.query(
      `SELECT numero_factura FROM facturas_compras 
       WHERE numero_factura IS NOT NULL 
       ORDER BY id_factura_compra DESC LIMIT 1;`
    );

    let numeroSiguiente = 1;

    if (result.rowCount > 0) {
      const ultimoNumero = result.rows[0].numero_factura;
      // Extraer el número de la factura (formato: FAC-XXXXX)
      const match = ultimoNumero.match(/FAC-(\d+)/);
      if (match) {
        numeroSiguiente = parseInt(match[1]) + 1;
      }
    }

    // Formatear con ceros a la izquierda (FAC-00001)
    return `FAC-${String(numeroSiguiente).padStart(5, '0')}`;
  } catch (error) {
    console.error('Error generando número de factura:', error);
    return `FAC-${Date.now()}`;
  }
};

// Registrar una nueva factura de compra con detalles, bodegas y productos_proveedores
const registrarCompra = async (id_proveedor, id_usuario, detalles, id_bodega_destino = null) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const numeroFactura = await generarNumeroFactura();

    // Obtener fecha actual para fecha_emision
    const hoy = new Date().toISOString().split('T')[0];

    // Calcular fecha de vencimiento (30 días desde hoy por defecto)
    const fechaVencimiento = new Date();
    fechaVencimiento.setDate(fechaVencimiento.getDate() + 30);
    const vencimiento = fechaVencimiento.toISOString().split('T')[0];

    // Si no se especifica bodega, usar la bodega principal
    let id_bodega = id_bodega_destino;
    if (!id_bodega) {
      const bodegaResult = await client.query(
        `SELECT id_bodega FROM bodegas WHERE tipo = 'bodega' AND estado = true ORDER BY id_bodega LIMIT 1;`
      );
      if (bodegaResult.rowCount === 0) {
        throw new Error('No se encontró una bodega principal activa para el inventario');
      }
      id_bodega = bodegaResult.rows[0].id_bodega;
    }

    // Verificar que la bodega existe y está activa
    const bodegaCheck = await client.query(
      `SELECT nombre FROM bodegas WHERE id_bodega = $1 AND estado = true;`,
      [id_bodega]
    );
    if (bodegaCheck.rowCount === 0) {
      throw new Error('La bodega seleccionada no existe o está inactiva');
    }

    // Crear factura base con número de factura, fecha_emision y fecha_vencimiento generados
    const facturaQuery = `
      INSERT INTO facturas_compras (id_proveedor, id_usuario, numero_factura, fecha_emision, fecha_vencimiento, total, estado)
      VALUES ($1, $2, $3, $4, $5, 0, 'pagada')
      RETURNING id_factura_compra;
    `;
    const facturaResult = await client.query(facturaQuery, [id_proveedor, id_usuario, numeroFactura, hoy, vencimiento]);
    const id_factura_compra = facturaResult.rows[0].id_factura_compra;

    let totalFactura = 0;

    for (const item of detalles) {
      const { id_producto, cantidad, precio_unitario, codigo_proveedor } = item;

      // Verificar que el producto exista
      const existeProducto = await client.query(
        `SELECT id_producto, nombre, cantidad_disponible FROM productos WHERE id_producto = $1;`,
        [id_producto]
      );
      if (existeProducto.rowCount === 0) {
        throw new Error(`El producto con ID ${id_producto} no existe.`);
      }

      const producto = existeProducto.rows[0];
      const subtotal = cantidad * precio_unitario;
      totalFactura += subtotal;

      // Insertar detalle de compra
      await client.query(
        `INSERT INTO facturas_compras_detalle (id_factura_compra, id_producto, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4);`,
        [id_factura_compra, id_producto, cantidad, precio_unitario]
      );

      // Actualizar o insertar en productos_proveedores con código_proveedor
      await client.query(
        `INSERT INTO productos_proveedores (id_producto, id_proveedor, codigo_proveedor, precio_compra)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id_producto, id_proveedor) 
         DO UPDATE SET 
           precio_compra = EXCLUDED.precio_compra,
           codigo_proveedor = EXCLUDED.codigo_proveedor;`,
        [id_producto, id_proveedor, codigo_proveedor || null, precio_unitario]
      );

      // Verificar stock actual en la bodega específica
      const stockActualResult = await client.query(
        `SELECT stock FROM inventario_bodega WHERE id_bodega = $1 AND id_producto = $2;`,
        [id_bodega, id_producto]
      );

      const saldoAnterior = stockActualResult.rowCount > 0 ? stockActualResult.rows[0].stock : 0;
      const saldoActual = saldoAnterior + cantidad;

      // Actualizar o insertar en inventario_bodega
      if (stockActualResult.rowCount > 0) {
        await client.query(
          `UPDATE inventario_bodega SET stock = stock + $1 
           WHERE id_bodega = $2 AND id_producto = $3;`,
          [cantidad, id_bodega, id_producto]
        );
      } else {
        await client.query(
          `INSERT INTO inventario_bodega (id_bodega, id_producto, stock)
           VALUES ($1, $2, $3);`,
          [id_bodega, id_producto, cantidad]
        );
      }

      // Insertar movimiento de inventario completo
      const bodegaNombre = bodegaCheck.rows[0].nombre;
      const observacion = `Compra a proveedor - Factura #${numeroFactura} - Bodega: ${bodegaNombre}`;

      await client.query(
        `INSERT INTO movimientos_inventario 
         (id_producto, id_usuario, id_bodega, id_factura_compra, tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones)
         VALUES ($1, $2, $3, $4, 'compra', $5, $6, $7, $8);`,
        [id_producto, id_usuario, id_bodega, id_factura_compra, cantidad, saldoAnterior, saldoActual, observacion]
      );
    }

    // Actualizar total de la factura
    await client.query(
      `UPDATE facturas_compras SET total = $1 WHERE id_factura_compra = $2;`,
      [totalFactura, id_factura_compra]
    );

    await client.query('COMMIT');

    console.log(`Compra registrada correctamente (Factura #${numeroFactura}) en bodega ${id_bodega}`);
    return {
      id_factura_compra,
      total: totalFactura,
      id_bodega_destino: id_bodega,
      numero_factura: numeroFactura,
      fecha_emision: hoy,
      fecha_vencimiento: vencimiento
    };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error registrando compra:', error.message);
    throw error;
  } finally {
    client.release();
  }
};

// Obtener bodegas disponibles
const obtenerBodegas = async () => {
  try {
    const result = await pool.query(`
      SELECT id_bodega, nombre, tipo, descripcion, capacidad_maxima, estado
      FROM bodegas 
      WHERE estado = true
      ORDER BY tipo, nombre;
    `);
    return result.rows;
  } catch (error) {
    console.error('Error obteniendo bodegas:', error);
    throw error;
  }
};

// Obtener precio de compra histórico de un producto con un proveedor
const obtenerPrecioCompraProveedor = async (id_producto, id_proveedor) => {
  try {
    const result = await pool.query(
      `SELECT precio_compra, codigo_proveedor 
       FROM productos_proveedores 
       WHERE id_producto = $1 AND id_proveedor = $2;`,
      [id_producto, id_proveedor]
    );

    if (result.rowCount > 0) {
      return result.rows[0];
    }
    return null;
  } catch (error) {
    console.error('Error obteniendo precio de compra:', error);
    return null;
  }
};

// Obtener productos por proveedor con sus códigos
const obtenerProductosPorProveedor = async (id_proveedor) => {
  try {
    const result = await pool.query(
      `SELECT 
        p.id_producto,
        p.nombre,
        p.marca,
        p.modelo,
        pp.codigo_proveedor,
        pp.precio_compra
       FROM productos p
       JOIN productos_proveedores pp ON p.id_producto = pp.id_producto
       WHERE pp.id_proveedor = $1
       ORDER BY p.nombre;`,
      [id_proveedor]
    );

    return result.rows;
  } catch (error) {
    console.error('Error obteniendo productos por proveedor:', error);
    throw error;
  }
};

// Listar todas las facturas con proveedor, usuario y detalles
const obtenerFacturas = async () => {
  const facturasRes = await pool.query(`
    SELECT 
      fc.id_factura_compra,
      fc.id_proveedor,
      fc.id_usuario,
      fc.fecha,
      fc.total,
      fc.estado,
      fc.numero_factura,
      fc.fecha_emision,
      fc.fecha_vencimiento,
      -- Datos del proveedor
      p.nombre AS proveedor_nombre,
      p.ruc AS proveedor_ruc,
      p.telefono AS proveedor_telefono,
      p.correo AS proveedor_correo,
      p.tipo_proveedor AS proveedor_tipo,
      -- Datos del usuario
      u.nombre AS usuario_nombre,
      u.correo AS usuario_correo
    FROM facturas_compras fc
    JOIN proveedores p ON fc.id_proveedor = p.id_proveedor
    JOIN usuarios u ON fc.id_usuario = u.id_usuario
    ORDER BY fc.fecha DESC;
  `);

  const facturas = facturasRes.rows;

  for (const factura of facturas) {
    const detallesRes = await pool.query(
      `
      SELECT 
        d.id_detalle_compra,
        d.id_producto,
        d.cantidad,
        d.precio_unitario,
        d.subtotal,
        pr.nombre AS producto_nombre,
        pr.marca AS producto_marca,
        pr.modelo AS producto_modelo,
        pr.descripcion AS producto_descripcion,
        pp.codigo_proveedor -- Incluir código del proveedor en los detalles
      FROM facturas_compras_detalle d
      JOIN productos pr ON d.id_producto = pr.id_producto
      LEFT JOIN productos_proveedores pp ON d.id_producto = pp.id_producto AND pp.id_proveedor = $1
      WHERE d.id_factura_compra = $2;
      `,
      [factura.id_proveedor, factura.id_factura_compra]
    );

    factura.detalles = detallesRes.rows;

    // Estructura de proveedor
    factura.proveedor = {
      id_proveedor: factura.id_proveedor,
      nombre: factura.proveedor_nombre,
      ruc: factura.proveedor_ruc,
      telefono: factura.proveedor_telefono,
      correo: factura.proveedor_correo,
      tipo_proveedor: factura.proveedor_tipo
    };

    // Estructura del usuario
    factura.usuario = {
      id_usuario: factura.id_usuario,
      nombre: factura.usuario_nombre,
      correo: factura.usuario_correo
    };

    // Eliminar campos duplicados
    delete factura.proveedor_nombre;
    delete factura.proveedor_ruc;
    delete factura.proveedor_telefono;
    delete factura.proveedor_correo;
    delete factura.proveedor_tipo;
    delete factura.usuario_nombre;
    delete factura.usuario_correo;
  }

  return facturas;
};

// Obtener detalle completo de una factura específica
const obtenerDetalleFactura = async (id_factura_compra) => {
  try {
    // Obtener información básica de la factura
    const facturaRes = await pool.query(
      `
      SELECT 
        fc.*,
        p.nombre AS proveedor_nombre,
        p.ruc AS proveedor_ruc,
        p.telefono AS proveedor_telefono,
        p.correo AS proveedor_correo,
        p.direccion AS proveedor_direccion,
        u.nombre AS usuario_nombre,
        u.correo AS usuario_correo
      FROM facturas_compras fc
      JOIN proveedores p ON fc.id_proveedor = p.id_proveedor
      JOIN usuarios u ON fc.id_usuario = u.id_usuario
      WHERE fc.id_factura_compra = $1;
      `,
      [id_factura_compra]
    );

    if (facturaRes.rowCount === 0) {
      throw new Error('Factura no encontrada');
    }

    const factura = facturaRes.rows[0];

    // Obtener detalles de los productos incluyendo código_proveedor
    const detallesRes = await pool.query(
      `
      SELECT 
        d.*,
        pr.nombre AS producto_nombre,
        pr.marca AS producto_marca,
        pr.modelo AS producto_modelo,
        pr.descripcion AS producto_descripcion,
        pr.foto_url AS producto_imagen,
        pp.codigo_proveedor -- Incluir código del proveedor
      FROM facturas_compras_detalle d
      JOIN productos pr ON d.id_producto = pr.id_producto
      LEFT JOIN productos_proveedores pp ON d.id_producto = pp.id_producto AND pp.id_proveedor = $1
      WHERE d.id_factura_compra = $2
      ORDER BY d.id_detalle_compra;
      `,
      [factura.id_proveedor, id_factura_compra]
    );

    // Obtener movimientos de inventario relacionados
    const movimientosRes = await pool.query(
      `
      SELECT 
        mi.*,
        b.nombre AS bodega_nombre
      FROM movimientos_inventario mi
      LEFT JOIN bodegas b ON mi.id_bodega = b.id_bodega
      WHERE mi.id_factura_compra = $1
      ORDER BY mi.fecha DESC;
      `,
      [id_factura_compra]
    );

    return {
      ...factura,
      detalles: detallesRes.rows,
      movimientos: movimientosRes.rows
    };
  } catch (error) {
    console.error('Error en obtenerDetalleFactura:', error);
    throw error;
  }
};

// Nueva función para obtener facturas por proveedor
const obtenerFacturasPorProveedor = async (id_proveedor) => {
  const facturasRes = await pool.query(
    `
    SELECT 
      fc.*,
      u.nombre AS usuario_nombre
    FROM facturas_compras fc
    JOIN usuarios u ON fc.id_usuario = u.id_usuario
    WHERE fc.id_proveedor = $1
    ORDER BY fc.fecha DESC;
    `,
    [id_proveedor]
  );

  return facturasRes.rows;
};

// Anular una compra
const anularCompra = async (id_factura_compra, motivo, id_usuario) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Verificar factura
    const facturaRes = await client.query('SELECT * FROM facturas_compras WHERE id_factura_compra = $1', [id_factura_compra]);
    if (facturaRes.rowCount === 0) throw new Error('Factura no encontrada');
    const factura = facturaRes.rows[0];

    if (factura.estado === 'anulada') throw new Error('La factura ya está anulada');

    // 2. Obtener detalles para revertir stock
    const detallesRes = await client.query('SELECT * FROM facturas_compras_detalle WHERE id_factura_compra = $1', [id_factura_compra]);
    const detalles = detallesRes.rows;

    // 3. Revertir stock
    for (const detalle of detalles) {
      // Buscar bodega del movimiento original
      const movRes = await client.query('SELECT id_bodega FROM movimientos_inventario WHERE id_factura_compra = $1 AND id_producto = $2 AND tipo_movimiento = \'compra\' LIMIT 1', [id_factura_compra, detalle.id_producto]);

      if (movRes.rowCount > 0) {
        const id_bodega = movRes.rows[0].id_bodega;

        // Obtener stock actual
        const stockRes = await client.query('SELECT stock FROM inventario_bodega WHERE id_bodega = $1 AND id_producto = $2', [id_bodega, detalle.id_producto]);
        const currentStock = stockRes.rows[0].stock;
        const newStock = currentStock - detalle.cantidad;

        // Actualizar stock
        await client.query('UPDATE inventario_bodega SET stock = $1 WHERE id_bodega = $2 AND id_producto = $3', [newStock, id_bodega, detalle.id_producto]);

        // Registrar movimiento de anulación
        await client.query(
          `INSERT INTO movimientos_inventario (id_producto, id_usuario, id_bodega, id_factura_compra, tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones)
                 VALUES ($1, $2, $3, $4, 'anulacion_compra', $5, $6, $7, $8)`,
          [detalle.id_producto, id_usuario, id_bodega, id_factura_compra, -detalle.cantidad, currentStock, newStock, `Anulación de compra #${factura.numero_factura}: ${motivo}`]
        );
      }
    }

    // 4. Actualizar estado de factura
    await client.query('UPDATE facturas_compras SET estado = \'anulada\' WHERE id_factura_compra = $1', [id_factura_compra]);

    await client.query('COMMIT');
    return { message: 'Compra anulada correctamente' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const actualizarCompra = async (id_factura_compra, datos) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const allowedFields = ['id_proveedor', 'numero_factura', 'fecha_emision', 'fecha_vencimiento', 'estado'];
    const updates = [];
    const values = [];
    let count = 1;

    for (const [key, value] of Object.entries(datos)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = $${count}`);
        values.push(value);
        count++;
      }
    }

    if (updates.length === 0) {
      await client.query('ROLLBACK');
      return { message: 'No hay campos para actualizar' };
    }

    values.push(id_factura_compra);
    const query = `UPDATE facturas_compras SET ${updates.join(', ')} WHERE id_factura_compra = $${count} RETURNING *`;

    const result = await client.query(query, values);

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const devolverCompra = async (id_factura_compra, items, motivo, id_usuario) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Verificar la factura
    const facturaQuery = 'SELECT * FROM facturas_compras WHERE id_factura_compra = $1';
    const facturaResult = await client.query(facturaQuery, [id_factura_compra]);
    if (facturaResult.rows.length === 0) {
      throw new Error('Factura de compra no encontrada');
    }
    const factura = facturaResult.rows[0];

    let totalDevolucion = 0;

    // 2. Procesar items
    for (const item of items) {
      const { id_producto, cantidad } = item;

      // Verificar detalle original
      const detalleQuery = 'SELECT * FROM facturas_compras_detalle WHERE id_factura_compra = $1 AND id_producto = $2';
      const detalleResult = await client.query(detalleQuery, [id_factura_compra, id_producto]);

      if (detalleResult.rows.length === 0) {
        throw new Error(`Producto ${id_producto} no pertenece a esta factura`);
      }
      const detalle = detalleResult.rows[0];

      if (cantidad > detalle.cantidad) {
        throw new Error(`Cantidad a devolver excede la cantidad comprada para el producto ${id_producto}`);
      }

      // Actualizar stock (RESTAR al stock porque es una devolución de compra, devolvemos al proveedor)
      const movRes = await client.query('SELECT id_bodega FROM movimientos_inventario WHERE id_factura_compra = $1 AND id_producto = $2 AND tipo_movimiento = \'compra\' LIMIT 1', [id_factura_compra, id_producto]);
      let id_bodega = null;
      if (movRes.rowCount > 0) {
        id_bodega = movRes.rows[0].id_bodega;

        // Actualizar stock
        await client.query('UPDATE inventario_bodega SET stock = stock - $1 WHERE id_bodega = $2 AND id_producto = $3', [cantidad, id_bodega, id_producto]);

        // Registrar movimiento
        const stockRes = await client.query('SELECT stock FROM inventario_bodega WHERE id_bodega = $1 AND id_producto = $2', [id_bodega, id_producto]);
        const nuevoStock = stockRes.rows[0].stock;

        await client.query(
          `INSERT INTO movimientos_inventario 
             (id_producto, id_usuario, id_bodega, id_factura_compra, tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones)
             VALUES ($1, $2, $3, $4, 'salida', $5, $6, $7, $8)`,
          [id_producto, id_usuario, id_bodega, id_factura_compra, cantidad, nuevoStock + cantidad, nuevoStock, `Devolución Compra #${factura.numero_factura}: ${motivo}`]
        );
      } else {
        console.warn(`No se encontró bodega para devolución de producto ${id_producto} en factura ${id_factura_compra}`);
      }

      // Calcular monto
      totalDevolucion += Number(detalle.precio_unitario) * cantidad;
    }

    // 3. Actualizar observaciones (OMITIDO: Columna no existe)
    // const nuevaObservacion = (factura.observaciones || '') + `\n[DEVOLUCIÓN] $${totalDevolucion.toFixed(2)} - Motivo: ${motivo}`;

    // const updateFacturaQuery = 'UPDATE facturas_compras SET observaciones = $1 WHERE id_factura_compra = $2';
    // await client.query(updateFacturaQuery, [nuevaObservacion, id_factura_compra]);

    await client.query('COMMIT');
    return { message: 'Devolución de compra procesada correctamente' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  crearCompra: registrarCompra,
  registrarCompra, // Added alias
  obtenerCompras: obtenerFacturas,
  obtenerFacturas,
  obtenerCompraPorId: obtenerDetalleFactura,
  obtenerDetalleFactura,
  anularCompra,
  sugerirPrecioCompraProveedor: obtenerPrecioCompraProveedor,
  obtenerPrecioCompraProveedor, // Added alias
  actualizarCompra,
  devolverCompra,
  obtenerBodegas,
  obtenerProductosPorProveedor,
  obtenerFacturasPorProveedor
};

