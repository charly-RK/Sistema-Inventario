const pool = require('../config/db');


const asegurarEstructuraClientes = async () => {
  try {
    await pool.query(`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name='clientes' AND column_name='id_usuario') THEN
          ALTER TABLE clientes ADD COLUMN id_usuario INT REFERENCES usuarios(id_usuario);
        END IF;
      END $$;
    `);
    console.log('Estructura de clientes verificada correctamente');
  } catch (error) {
    console.error('Error verificando estructura de clientes:', error);
  }
};


asegurarEstructuraClientes();

// Generar número de factura único para ventas
const generarNumeroFacturaVenta = async () => {
  try {
    const result = await pool.query(
      `SELECT numero_factura FROM facturas_ventas 
       WHERE numero_factura IS NOT NULL 
       ORDER BY id_factura_venta DESC LIMIT 1;`
    );

    let numeroSiguiente = 1;

    if (result.rowCount > 0) {
      const ultimoNumero = result.rows[0].numero_factura;
      const match = ultimoNumero.match(/FAC-V-(\d+)/);
      if (match) {
        numeroSiguiente = parseInt(match[1]) + 1;
      }
    }

    return `FAC-V-${String(numeroSiguiente).padStart(5, '0')}`;
  } catch (error) {
    console.error('Error generando número de factura venta:', error);
    return `FAC-V-${Date.now()}`;
  }
};

// Buscar o crear cliente con gestión de empleados y usuarios
const buscarOcrearCliente = async (clienteData, id_usuario_vendedor) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { cedula_ruc, nombres, apellidos, telefono, correo, direccion, tipo_cliente = 'persona' } = clienteData;

    // BUSCAR EN LA TABLA DE USUARIOS (empleados)
    const usuarioExistente = await client.query(
      `SELECT u.*, r.nombre as rol_nombre
       FROM usuarios u
       LEFT JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.cedula_ruc = $1;`,
      [cedula_ruc]
    );

    let usuarioInfo = null;
    if (usuarioExistente.rowCount > 0) {
      usuarioInfo = {
        id_usuario: usuarioExistente.rows[0].id_usuario,
        nombre: usuarioExistente.rows[0].nombre,
        correo: usuarioExistente.rows[0].correo,
        telefono: usuarioExistente.rows[0].telefono,
        direccion: usuarioExistente.rows[0].direccion,
        rol: usuarioExistente.rows[0].rol_nombre
      };

      // Verificar si ya existe como cliente (vinculado)
      const clienteVinculado = await client.query(
        `SELECT * FROM clientes 
         WHERE id_usuario = $1 OR cedula_ruc = $2;`,
        [usuarioInfo.id_usuario, cedula_ruc]
      );

      let id_cliente;

      if (clienteVinculado.rowCount > 0) {
        // Ya existe cliente vinculado, usar ese
        id_cliente = clienteVinculado.rows[0].id_cliente;

        // Actualizar datos del cliente si son diferentes
        await client.query(
          `UPDATE clientes SET
            nombres = COALESCE(NULLIF($1, ''), nombres),
            apellidos = COALESCE(NULLIF($2, ''), apellidos),
            telefono = COALESCE(NULLIF($3, ''), telefono),
            correo = COALESCE(NULLIF($4, ''), correo),
            direccion = COALESCE(NULLIF($5, ''), direccion)
           WHERE id_cliente = $6;`,
          [nombres, apellidos, telefono, correo, direccion, id_cliente]
        );
      } else {
        // Crear nuevo cliente vinculado al usuario
        const nuevoCliente = await client.query(
          `INSERT INTO clientes 
           (cedula_ruc, nombres, apellidos, telefono, correo, direccion, tipo_cliente, id_usuario, fecha_registro)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
           RETURNING *;`,
          [
            cedula_ruc,
            nombres || usuarioInfo.nombre,
            apellidos || '',
            telefono || usuarioInfo.telefono,
            correo || usuarioInfo.correo,
            direccion || usuarioInfo.direccion,
            'persona',
            usuarioInfo.id_usuario
          ]
        );
        id_cliente = nuevoCliente.rows[0].id_cliente;
      }

      await client.query('COMMIT');
      return {
        id_cliente: id_cliente,
        es_empleado: true,
        es_usuario: true,
        rol: usuarioInfo.rol,
        datos: {
          ...usuarioInfo,
          cedula_ruc: cedula_ruc,
          nombres: nombres || usuarioInfo.nombre,
          apellidos: apellidos || '',
          telefono: telefono || usuarioInfo.telefono,
          correo: correo || usuarioInfo.correo,
          direccion: direccion || usuarioInfo.direccion
        }
      };
    }

    // BUSCAR EN CLIENTES
    const clienteExistente = await client.query(
      `SELECT * FROM clientes WHERE cedula_ruc = $1;`,
      [cedula_ruc]
    );

    if (clienteExistente.rowCount > 0) {
      // Cliente ya existe, actualizar si hay nuevos datos
      await client.query(
        `UPDATE clientes SET
          nombres = COALESCE(NULLIF($1, ''), nombres),
          apellidos = COALESCE(NULLIF($2, ''), apellidos),
          telefono = COALESCE(NULLIF($3, ''), telefono),
          correo = COALESCE(NULLIF($4, ''), correo),
          direccion = COALESCE(NULLIF($5, ''), direccion)
         WHERE id_cliente = $6;`,
        [nombres, apellidos, telefono, correo, direccion, clienteExistente.rows[0].id_cliente]
      );

      await client.query('COMMIT');
      return {
        id_cliente: clienteExistente.rows[0].id_cliente,
        es_empleado: false,
        es_usuario: false,
        rol: null,
        datos: clienteExistente.rows[0]
      };
    }

    //CREAR NUEVO CLIENTE 
    const nuevoCliente = await client.query(
      `INSERT INTO clientes 
       (cedula_ruc, nombres, apellidos, telefono, correo, direccion, tipo_cliente, fecha_registro)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
       RETURNING *;`,
      [cedula_ruc, nombres, apellidos, telefono, correo, direccion, tipo_cliente]
    );

    await client.query('COMMIT');

    return {
      id_cliente: nuevoCliente.rows[0].id_cliente,
      es_empleado: false,
      es_usuario: false,
      rol: null,
      datos: nuevoCliente.rows[0]
    };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en buscarOcrearCliente:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Función para buscar cliente/empleado por cédula (para frontend)
const buscarCliente = async (cedula_ruc) => {
  try {
    // Buscar primero en usuarios (empleados)
    const usuarioResult = await pool.query(
      `SELECT 
        u.*,
        r.nombre as rol_nombre,
        'usuario' as tipo
       FROM usuarios u
       LEFT JOIN roles r ON u.id_rol = r.id_rol
       WHERE u.cedula_ruc = $1;`,
      [cedula_ruc]
    );

    if (usuarioResult.rowCount > 0) {
      const usuario = usuarioResult.rows[0];

      // Verificar si ya tiene cliente vinculado
      const clienteVinculado = await pool.query(
        `SELECT * FROM clientes WHERE id_usuario = $1 OR cedula_ruc = $2;`,
        [usuario.id_usuario, cedula_ruc]
      );

      let clienteData = null;
      if (clienteVinculado.rowCount > 0) {
        clienteData = clienteVinculado.rows[0];
      }

      return {
        encontrado: true,
        tipo: 'usuario',
        es_empleado: true,
        id_usuario: usuario.id_usuario,
        rol: usuario.rol_nombre,
        datos_usuario: {
          id_usuario: usuario.id_usuario,
          nombre: usuario.nombre,
          correo: usuario.correo,
          telefono: usuario.telefono,
          direccion: usuario.direccion,
          rol: usuario.rol_nombre,
          cedula_ruc: usuario.cedula_ruc
        },
        datos_cliente: clienteData,
        mensaje: 'Usuario encontrado (aplica descuento por rol)'
      };
    }

    // Si no es usuario, buscar en clientes
    const clienteResult = await pool.query(
      `SELECT 
        c.*,
        'cliente' as tipo,
        false as es_empleado
       FROM clientes c
       WHERE c.cedula_ruc = $1;`,
      [cedula_ruc]
    );

    if (clienteResult.rowCount > 0) {
      const cliente = clienteResult.rows[0];

      return {
        encontrado: true,
        tipo: 'cliente',
        es_empleado: false,
        id_cliente: cliente.id_cliente,
        rol: null,
        datos_cliente: cliente,
        datos_usuario: null,
        mensaje: 'Cliente encontrado (no aplica descuento)'
      };
    }

    // No encontrado en ninguna tabla
    return {
      encontrado: false,
      tipo: 'nuevo',
      es_empleado: false,
      mensaje: 'No encontrado. Se puede crear nuevo cliente.'
    };
  } catch (error) {
    console.error('Error buscando cliente:', error);
    throw error;
  }
};

// Calcular descuento según el tipo de cliente
const calcularDescuento = (rol, total) => {
  const descuentos = {
    'administrador': 0.25,    // 25% descuento
    'empleado': 0.20,         // 20% descuento
    'vendedor': 0.10          // 10% descuento
  };

  const porcentajeDescuento = descuentos[rol] || 0;
  const montoDescuento = total * porcentajeDescuento;
  const totalConDescuento = total - montoDescuento;

  return {
    porcentaje: porcentajeDescuento,
    porcentaje_texto: `${(porcentajeDescuento * 100).toFixed(0)}%`,
    monto: montoDescuento,
    total: totalConDescuento,
    total_sin_descuento: total,
    aplicado: porcentajeDescuento > 0
  };
};

// Registrar una nueva venta con gestión de empleados y descuentos
const registrarVenta = async (clienteData, id_usuario_vendedor, detalles, metodo_pago = 'efectivo', observaciones = '', credito = null) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Buscar o crear cliente usando la nueva función
    const clienteInfo = await buscarOcrearCliente(clienteData, id_usuario_vendedor);
    const id_cliente = clienteInfo.id_cliente;

    // Generar número de factura
    const numeroFactura = await generarNumeroFacturaVenta();

    // Insertar factura de venta (total temporal 0)
    const facturaQuery = `
      INSERT INTO facturas_ventas (id_cliente, id_usuario, numero_factura, metodo_pago, total, estado, observaciones)
      VALUES ($1, $2, $3, $4, 0, 'emitida', $5)
      RETURNING id_factura_venta;
    `;
    const facturaResult = await client.query(facturaQuery, [
      id_cliente, id_usuario_vendedor, numeroFactura, metodo_pago, observaciones
    ]);
    const id_factura_venta = facturaResult.rows[0].id_factura_venta;

    let totalVenta = 0;
    const detallesProcesados = [];

    // Procesar cada producto en la venta
    for (const item of detalles) {
      const { id_producto, cantidad, precio_unitario, id_bodega } = item;

      if (!id_bodega) {
        throw new Error('Se requiere especificar la bodega de origen para cada producto');
      }

      // Verificar stock disponible en la bodega específica
      const stockResult = await client.query(
        `SELECT stock FROM inventario_bodega 
         WHERE id_bodega = $1 AND id_producto = $2;`,
        [id_bodega, id_producto]
      );

      if (stockResult.rowCount === 0 || stockResult.rows[0].stock < cantidad) {
        throw new Error(`Stock insuficiente para el producto ID ${id_producto} en la bodega seleccionada`);
      }

      const stockAnterior = stockResult.rows[0].stock;
      const stockActual = stockAnterior - cantidad;
      const subtotal = cantidad * precio_unitario;
      totalVenta += subtotal;

      // Insertar detalle de venta
      await client.query(
        `INSERT INTO facturas_ventas_detalle (id_factura_venta, id_producto, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4);`,
        [id_factura_venta, id_producto, cantidad, precio_unitario]
      );

      // Actualizar inventario en la bodega específica
      await client.query(
        `UPDATE inventario_bodega SET stock = stock - $1 
         WHERE id_bodega = $2 AND id_producto = $3;`,
        [cantidad, id_bodega, id_producto]
      );

      // Obtener nombre de bodega para el movimiento
      const bodegaInfo = await client.query(
        `SELECT nombre FROM bodegas WHERE id_bodega = $1;`,
        [id_bodega]
      );
      const bodegaNombre = bodegaInfo.rows[0]?.nombre || 'Bodega Desconocida';

      // Registrar movimiento de inventario
      const observacionMovimiento = `Venta - Factura #${numeroFactura} - Bodega: ${bodegaNombre}`;

      await client.query(
        `INSERT INTO movimientos_inventario 
         (id_producto, id_usuario, id_bodega, id_factura_venta, tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones)
         VALUES ($1, $2, $3, $4, 'venta', $5, $6, $7, $8);`,
        [id_producto, id_usuario_vendedor, id_bodega, id_factura_venta, cantidad, stockAnterior, stockActual, observacionMovimiento]
      );

      // Guardar detalle procesado
      detallesProcesados.push({
        id_producto,
        cantidad,
        precio_unitario,
        subtotal
      });

      // Verificar stock mínimo y crear notificaciones si es necesario
      const productoInfo = await client.query(
        `SELECT nombre, stock_minimo FROM productos WHERE id_producto = $1;`,
        [id_producto]
      );

      if (productoInfo.rows.length > 0) {
        const producto = productoInfo.rows[0];
        if (stockActual <= producto.stock_minimo) {
          // Notificar a administradores
          const admins = await client.query(
            `SELECT id_usuario FROM usuarios WHERE id_rol = 1 AND estado = true;`
          );

          for (const admin of admins.rows) {
            await client.query(
              `INSERT INTO notificaciones (id_usuario, mensaje, tipo)
               VALUES ($1, $2, 'warning');`,
              [
                admin.id_usuario,
                `Stock bajo: ${producto.nombre} tiene ${stockActual} unidades (mínimo: ${producto.stock_minimo})`
              ]
            );
          }
        }
      }
    }

    // CALCULAR DESCUENTOS SI ES EMPLEADO/USUARIO
    let descuentoInfo = null;
    let totalFinal = totalVenta;

    if (clienteInfo.es_empleado && clienteInfo.rol) {
      descuentoInfo = calcularDescuento(clienteInfo.rol, totalVenta);
      totalFinal = descuentoInfo.total;

      // Registrar información del descuento en observaciones
      let obsDescuento = `Descuento ${clienteInfo.rol}: ${descuentoInfo.porcentaje_texto} (-$${descuentoInfo.monto.toFixed(2)})`;

      if (observaciones) {
        observaciones += ` | ${obsDescuento}`;
      } else {
        observaciones = obsDescuento;
      }

      await client.query(
        `UPDATE facturas_ventas SET observaciones = $1 WHERE id_factura_venta = $2;`,
        [observaciones, id_factura_venta]
      );
    }

    // Actualizar total de la factura
    await client.query(
      `UPDATE facturas_ventas SET total = $1 WHERE id_factura_venta = $2;`,
      [totalFinal, id_factura_venta]
    );

    // Manejar venta a crédito si aplica
    if (metodo_pago === 'credito' && credito) {
      const { numero_cuotas, fecha_vencimiento } = credito;
      const monto_cuota = totalFinal / numero_cuotas;

      const creditoResult = await client.query(
        `INSERT INTO ventas_credito (id_factura_venta, monto_total, numero_cuotas, monto_cuota, fecha_vencimiento)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id_credito;`,
        [id_factura_venta, totalFinal, numero_cuotas, monto_cuota, fecha_vencimiento]
      );

      const id_credito = creditoResult.rows[0].id_credito;

      // Generar cuotas
      for (let i = 1; i <= numero_cuotas; i++) {
        const fechaCuota = new Date(fecha_vencimiento);
        fechaCuota.setMonth(fechaCuota.getMonth() + (i - 1));

        await client.query(
          `INSERT INTO cuotas_credito (id_credito, numero_cuota, monto, fecha_vencimiento)
           VALUES ($1, $2, $3, $4);`,
          [id_credito, i, monto_cuota, fechaCuota]
        );
      }
    }

    await client.query('COMMIT');

    console.log(`Venta registrada correctamente (Factura #${numeroFactura}) para ${clienteInfo.es_empleado ? 'empleado' : 'cliente'}`);
    return {
      id_factura_venta,
      total: totalFinal,
      total_sin_descuento: totalVenta,
      numero_factura: numeroFactura,
      metodo_pago,
      cliente: clienteInfo.datos,
      es_empleado: clienteInfo.es_empleado,
      es_usuario: clienteInfo.es_usuario,
      rol: clienteInfo.rol,
      descuento: descuentoInfo,
      detalles: detallesProcesados
    };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error registrando venta:', error.message);
    throw error;
  } finally {
    client.release();
  }
};

// Obtener todas las ventas con información completa
const obtenerVentas = async () => {
  try {
    const ventasRes = await pool.query(`
      SELECT 
        fv.id_factura_venta,
        fv.id_cliente,
        fv.id_usuario,
        fv.numero_factura,
        fv.fecha_emision,
        fv.metodo_pago,
        fv.total,
        fv.estado,
        fv.observaciones,
        -- Datos del cliente
        c.nombres AS cliente_nombres,
        c.apellidos AS cliente_apellidos,
        c.cedula_ruc AS cliente_cedula,
        c.telefono AS cliente_telefono,
        c.correo AS cliente_correo,
        c.tipo_cliente AS cliente_tipo,
        c.id_usuario AS cliente_id_usuario,
        -- Datos del usuario vendedor
        u.nombre AS usuario_nombre,
        u.correo AS usuario_correo,
        -- Información de empleado si aplica
        u_empleado.nombre AS empleado_nombre,
        r.nombre AS empleado_rol
      FROM facturas_ventas fv
      LEFT JOIN clientes c ON fv.id_cliente = c.id_cliente
      JOIN usuarios u ON fv.id_usuario = u.id_usuario
      LEFT JOIN usuarios u_empleado ON c.id_usuario = u_empleado.id_usuario
      LEFT JOIN roles r ON u_empleado.id_rol = r.id_rol
      ORDER BY fv.fecha_emision DESC;
    `);

    const ventas = ventasRes.rows;

    // Obtener detalles para cada venta
    for (const venta of ventas) {
      const detallesRes = await pool.query(
        `SELECT 
          d.id_detalle_venta,
          d.id_producto,
          d.cantidad,
          d.precio_unitario,
          d.subtotal,
          p.nombre AS producto_nombre,
          p.marca AS producto_marca,
          p.modelo AS producto_modelo
        FROM facturas_ventas_detalle d
        JOIN productos p ON d.id_producto = p.id_producto
        WHERE d.id_factura_venta = $1;`,
        [venta.id_factura_venta]
      );

      venta.detalles = detallesRes.rows;

      // Estructurar datos del cliente
      if (venta.id_cliente) {
        venta.cliente = {
          id_cliente: venta.id_cliente,
          nombres: venta.cliente_nombres,
          apellidos: venta.cliente_apellidos,
          cedula_ruc: venta.cliente_cedula,
          telefono: venta.cliente_telefono,
          correo: venta.cliente_correo,
          tipo_cliente: venta.cliente_tipo,
          es_empleado: venta.cliente_id_usuario !== null,
          rol: venta.empleado_rol
        };
      } else {
        venta.cliente = null;
      }

      // Estructurar datos del usuario vendedor
      venta.vendedor = {
        id_usuario: venta.id_usuario,
        nombre: venta.usuario_nombre,
        correo: venta.usuario_correo
      };

      // Limpiar campos duplicados
      delete venta.cliente_nombres;
      delete venta.cliente_apellidos;
      delete venta.cliente_cedula;
      delete venta.cliente_telefono;
      delete venta.cliente_correo;
      delete venta.cliente_tipo;
      delete venta.cliente_id_usuario;
      delete venta.usuario_nombre;
      delete venta.usuario_correo;
      delete venta.empleado_nombre;
      delete venta.empleado_rol;
    }

    return ventas;
  } catch (error) {
    console.error('Error obteniendo ventas:', error);
    throw error;
  }
};

// Obtener detalle completo de una venta específica
const obtenerDetalleVenta = async (id_factura_venta) => {
  try {

    const ventaRes = await pool.query(
      `SELECT 
        fv.*,
        c.nombres AS cliente_nombres,
        c.apellidos AS cliente_apellidos,
        c.cedula_ruc AS cliente_cedula,
        c.direccion AS cliente_direccion,
        c.telefono AS cliente_telefono,
        c.correo AS cliente_correo,
        c.tipo_cliente AS cliente_tipo,
        c.id_usuario AS cliente_id_usuario,
        u.nombre AS usuario_nombre,
        u.correo AS usuario_correo,
        u_empleado.nombre AS empleado_nombre,
        r.nombre AS empleado_rol
      FROM facturas_ventas fv
      LEFT JOIN clientes c ON fv.id_cliente = c.id_cliente
      JOIN usuarios u ON fv.id_usuario = u.id_usuario
      LEFT JOIN usuarios u_empleado ON c.id_usuario = u_empleado.id_usuario
      LEFT JOIN roles r ON u_empleado.id_rol = r.id_rol
      WHERE fv.id_factura_venta = $1;`,
      [id_factura_venta]
    );

    if (ventaRes.rowCount === 0) {
      throw new Error('Venta no encontrada');
    }

    const venta = ventaRes.rows[0];

    // Obtener detalles de los productos
    const detallesRes = await pool.query(
      `SELECT 
        d.*,
        p.nombre AS producto_nombre,
        p.marca AS producto_marca,
        p.modelo AS producto_modelo,
        p.descripcion AS producto_descripcion
      FROM facturas_ventas_detalle d
      JOIN productos p ON d.id_producto = p.id_producto
      WHERE d.id_factura_venta = $1
      ORDER BY d.id_detalle_venta;`,
      [id_factura_venta]
    );

    // Obtener movimientos de inventario relacionados
    const movimientosRes = await pool.query(
      `SELECT 
        mi.*,
        b.nombre AS bodega_nombre
      FROM movimientos_inventario mi
      LEFT JOIN bodegas b ON mi.id_bodega = b.id_bodega
      WHERE mi.id_factura_venta = $1
      ORDER BY mi.fecha DESC;`,
      [id_factura_venta]
    );

    // Obtener información de crédito si existe
    let creditoInfo = null;
    let cuotas = [];

    if (venta.metodo_pago === 'credito') {
      const creditoRes = await pool.query(
        `SELECT * FROM ventas_credito WHERE id_factura_venta = $1;`,
        [id_factura_venta]
      );

      if (creditoRes.rowCount > 0) {
        creditoInfo = creditoRes.rows[0];

        const cuotasRes = await pool.query(
          `SELECT * FROM cuotas_credito 
           WHERE id_credito = $1 
           ORDER BY numero_cuota;`,
          [creditoInfo.id_credito]
        );
        cuotas = cuotasRes.rows;
      }
    }

    // Estructurar respuesta
    return {
      ...venta,
      cliente: {
        nombres: venta.cliente_nombres,
        apellidos: venta.cliente_apellidos,
        cedula_ruc: venta.cliente_cedula,
        direccion: venta.cliente_direccion,
        telefono: venta.cliente_telefono,
        correo: venta.cliente_correo,
        tipo_cliente: venta.cliente_tipo,
        es_empleado: venta.cliente_id_usuario !== null,
        rol: venta.empleado_rol
      },
      vendedor: {
        nombre: venta.usuario_nombre,
        correo: venta.usuario_correo
      },
      detalles: detallesRes.rows,
      movimientos: movimientosRes.rows,
      credito: creditoInfo,
      cuotas: cuotas
    };
  } catch (error) {
    console.error('Error en obtenerDetalleVenta:', error);
    throw error;
  }
};

// Obtener ventas por cliente
const obtenerVentasPorCliente = async (id_cliente) => {
  try {
    const ventasRes = await pool.query(
      `SELECT 
        fv.*,
        u.nombre AS usuario_nombre
      FROM facturas_ventas fv
      JOIN usuarios u ON fv.id_usuario = u.id_usuario
      WHERE fv.id_cliente = $1
      ORDER BY fv.fecha_emision DESC;`,
      [id_cliente]
    );

    return ventasRes.rows;
  } catch (error) {
    console.error('Error obteniendo ventas por cliente:', error);
    throw error;
  }
};

// Anular una venta (revertir inventario)
const anularVenta = async (id_factura_venta, id_usuario, motivo) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verificar que la venta existe y no está ya anulada
    const ventaCheck = await client.query(
      `SELECT estado, numero_factura FROM facturas_ventas WHERE id_factura_venta = $1;`,
      [id_factura_venta]
    );

    if (ventaCheck.rowCount === 0) {
      throw new Error('Venta no encontrada');
    }

    if (ventaCheck.rows[0].estado === 'anulada') {
      throw new Error('La venta ya está anulada');
    }

    // Obtener detalles de la venta para revertir inventario
    const detallesRes = await client.query(
      `SELECT * FROM facturas_ventas_detalle WHERE id_factura_venta = $1;`,
      [id_factura_venta]
    );

    // Revertir inventario por cada producto
    for (const detalle of detallesRes.rows) {
      // Obtener bodega original del movimiento
      const movimientoRes = await client.query(
        `SELECT id_bodega FROM movimientos_inventario 
         WHERE id_factura_venta = $1 AND id_producto = $2
         ORDER BY id_movimiento DESC LIMIT 1;`,
        [id_factura_venta, detalle.id_producto]
      );

      if (movimientoRes.rowCount > 0) {
        const id_bodega = movimientoRes.rows[0].id_bodega;

        // Revertir stock en bodega
        await client.query(
          `UPDATE inventario_bodega SET stock = stock + $1 
           WHERE id_bodega = $2 AND id_producto = $3;`,
          [detalle.cantidad, id_bodega, detalle.id_producto]
        );

        // Registrar movimiento de devolución
        const stockActualResult = await client.query(
          `SELECT stock FROM inventario_bodega WHERE id_bodega = $1 AND id_producto = $2;`,
          [id_bodega, detalle.id_producto]
        );

        const saldoAnterior = stockActualResult.rows[0].stock - detalle.cantidad;
        const saldoActual = stockActualResult.rows[0].stock;

        await client.query(
          `INSERT INTO movimientos_inventario 
           (id_producto, id_usuario, id_bodega, id_factura_venta, tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones)
           VALUES ($1, $2, $3, $4, 'devolucion', $5, $6, $7, $8);`,
          [
            detalle.id_producto,
            id_usuario,
            id_bodega,
            id_factura_venta,
            detalle.cantidad,
            saldoAnterior,
            saldoActual,
            `Devolución por anulación - ${motivo}`
          ]
        );
      }
    }

    // Actualizar estado de la venta
    await client.query(
      `UPDATE facturas_ventas SET estado = 'anulada' WHERE id_factura_venta = $1;`,
      [id_factura_venta]
    );

    // Si era crédito, cancelar el crédito
    await client.query(
      `UPDATE ventas_credito SET estado = 'cancelado' WHERE id_factura_venta = $1;`,
      [id_factura_venta]
    );

    await client.query('COMMIT');

    return { success: true, message: 'Venta anulada correctamente' };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error anulando venta:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Función para vincular usuario existente a cliente
const vincularUsuarioACliente = async (id_usuario, datosCliente) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Obtener datos del usuario
    const usuarioResult = await client.query(
      `SELECT * FROM usuarios WHERE id_usuario = $1;`,
      [id_usuario]
    );

    if (usuarioResult.rowCount === 0) {
      throw new Error('Usuario no encontrado');
    }

    const usuario = usuarioResult.rows[0];

    // Verificar si ya existe cliente con esta cédula o usuario
    const clienteExistente = await client.query(
      `SELECT * FROM clientes 
       WHERE cedula_ruc = $1 OR id_usuario = $2;`,
      [usuario.cedula_ruc, id_usuario]
    );

    let id_cliente;

    if (clienteExistente.rowCount > 0) {
      // Actualizar cliente existente
      id_cliente = clienteExistente.rows[0].id_cliente;
      await client.query(
        `UPDATE clientes SET
          id_usuario = $1,
          nombres = COALESCE(NULLIF($2, ''), nombres),
          apellidos = COALESCE(NULLIF($3, ''), apellidos),
          telefono = COALESCE(NULLIF($4, ''), telefono),
          correo = COALESCE(NULLIF($5, ''), correo),
          direccion = COALESCE(NULLIF($6, ''), direccion)
         WHERE id_cliente = $7;`,
        [
          id_usuario,
          datosCliente.nombres || usuario.nombre,
          datosCliente.apellidos || '',
          datosCliente.telefono || usuario.telefono,
          datosCliente.correo || usuario.correo,
          datosCliente.direccion || usuario.direccion,
          id_cliente
        ]
      );
    } else {
      // Crear nuevo cliente vinculado
      const nuevoCliente = await client.query(
        `INSERT INTO clientes 
         (cedula_ruc, nombres, apellidos, telefono, correo, direccion, tipo_cliente, id_usuario, fecha_registro)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
         RETURNING id_cliente;`,
        [
          usuario.cedula_ruc,
          datosCliente.nombres || usuario.nombre,
          datosCliente.apellidos || '',
          datosCliente.telefono || usuario.telefono,
          datosCliente.correo || usuario.correo,
          datosCliente.direccion || usuario.direccion,
          'persona',
          id_usuario
        ]
      );
      id_cliente = nuevoCliente.rows[0].id_cliente;
    }

    await client.query('COMMIT');

    return {
      success: true,
      id_cliente: id_cliente,
      mensaje: 'Usuario vinculado correctamente a cliente'
    };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en vincularUsuarioACliente:', error);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  registrarVenta,
  obtenerVentas,
  obtenerDetalleVenta,
  obtenerVentasPorCliente,
  anularVenta,
  buscarCliente,
  buscarOcrearCliente,
  calcularDescuento,
  vincularUsuarioACliente
};

// Actualizar datos de una venta (cabecera)
const actualizarVenta = async (id_factura_venta, datos) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { id_cliente, metodo_pago, observaciones, fecha_emision } = datos;

    // Construir query dinámica
    let updateQuery = 'UPDATE facturas_ventas SET ';
    const values = [];
    let paramCount = 1;

    if (id_cliente) {
      updateQuery += `id_cliente = $${paramCount}, `;
      values.push(id_cliente);
      paramCount++;
    }

    if (metodo_pago) {
      updateQuery += `metodo_pago = $${paramCount}, `;
      values.push(metodo_pago);
      paramCount++;
    }

    if (observaciones !== undefined) {
      updateQuery += `observaciones = $${paramCount}, `;
      values.push(observaciones);
      paramCount++;
    }

    if (fecha_emision) {
      updateQuery += `fecha_emision = $${paramCount}, `;
      values.push(fecha_emision);
      paramCount++;
    }

    // Eliminar última coma y espacio
    if (values.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    updateQuery = updateQuery.slice(0, -2);
    updateQuery += ` WHERE id_factura_venta = $${paramCount} RETURNING *;`;
    values.push(id_factura_venta);

    const res = await client.query(updateQuery, values);

    await client.query('COMMIT');
    return res.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error actualizando venta:', error);
    throw error;
  } finally {
    client.release();
  }
};

const devolverVenta = async (id_factura_venta, items, motivo, id_usuario) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Obtener venta original
    const ventaRes = await client.query(
      `SELECT * FROM facturas_ventas WHERE id_factura_venta = $1`,
      [id_factura_venta]
    );

    if (ventaRes.rowCount === 0) throw new Error('Venta no encontrada');
    const venta = ventaRes.rows[0];

    let totalDevolucion = 0;

    for (const item of items) {
      const { id_producto, cantidad } = item;

      // Verificar detalle original
      const detalleRes = await client.query(
        `SELECT * FROM facturas_ventas_detalle 
         WHERE id_factura_venta = $1 AND id_producto = $2`,
        [id_factura_venta, id_producto]
      );

      if (detalleRes.rowCount === 0) {
        throw new Error(`Producto ${id_producto} no encontrado en la venta`);
      }

      const detalle = detalleRes.rows[0];
      if (cantidad > detalle.cantidad) {
        throw new Error(`Cantidad a devolver mayor a la vendida para producto ${id_producto}`);
      }

      const precioUnitario = parseFloat(detalle.precio_unitario);
      const montoItem = cantidad * precioUnitario;
      totalDevolucion += montoItem;

      // 2. Registrar en tabla devoluciones
      await client.query(
        `INSERT INTO devoluciones (tipo_devolucion, id_cliente, id_factura_venta, id_producto, id_usuario, cantidad, motivo, estado)
         VALUES ('cliente', $1, $2, $3, $4, $5, $6, 'procesada')`,
        [venta.id_cliente, id_factura_venta, id_producto, id_usuario, cantidad, motivo]
      );

      // 3. Reingresar al inventario
      const movRes = await client.query(
        `SELECT id_bodega FROM movimientos_inventario 
         WHERE id_factura_venta = $1 AND id_producto = $2 AND tipo_movimiento = 'venta'
         LIMIT 1`,
        [id_factura_venta, id_producto]
      );

      let id_bodega = null;
      if (movRes.rowCount > 0) {
        id_bodega = movRes.rows[0].id_bodega;
      } else {
        const bodegaRes = await client.query(`SELECT id_bodega FROM bodegas WHERE tipo='bodega' LIMIT 1`);
        id_bodega = bodegaRes.rows[0].id_bodega;
      }

      // Actualizar stock
      await client.query(
        `UPDATE inventario_bodega SET stock = stock + $1 WHERE id_bodega = $2 AND id_producto = $3`,
        [cantidad, id_bodega, id_producto]
      );

      // Registrar movimiento
      const stockRes = await client.query(
        `SELECT stock FROM inventario_bodega WHERE id_bodega = $1 AND id_producto = $2`,
        [id_bodega, id_producto]
      );
      const nuevoStock = stockRes.rows[0].stock;

      await client.query(
        `INSERT INTO movimientos_inventario 
         (id_producto, id_usuario, id_bodega, id_factura_venta, tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones)
         VALUES ($1, $2, $3, $4, 'entrada', $5, $6, $7, $8)`,
        [id_producto, id_usuario, id_bodega, id_factura_venta, cantidad, nuevoStock - cantidad, nuevoStock, `Devolución Venta #${venta.numero_factura}: ${motivo}`]
      );
    }

    // 4. Actualizar observaciones (NO ESTADO para evitar error de constraint)
    const nuevaObservacion = (venta.observaciones || '') + `\n[DEVOLUCIÓN] $${totalDevolucion.toFixed(2)} - Motivo: ${motivo}`;

    await client.query(
      `UPDATE facturas_ventas SET observaciones = $1 WHERE id_factura_venta = $2`,
      [nuevaObservacion, id_factura_venta]
    );

    await client.query('COMMIT');
    return { message: 'Devolución procesada correctamente', total_devuelto: totalDevolucion };

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en devolverVenta:', error);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  registrarVenta,
  obtenerVentas,
  obtenerDetalleVenta,
  obtenerVentasPorCliente,
  anularVenta,
  buscarCliente,
  buscarOcrearCliente,
  calcularDescuento,
  vincularUsuarioACliente,
  actualizarVenta,
  devolverVenta
};