const pool = require('../config/db');

// Obtener historial de movimientos
const obtenerHistorial = async (req, res) => {
    try {
        const { limite = 100, pagina = 1, filtro = '', fechaInicio, fechaFin, tipo } = req.query;
        const offset = (pagina - 1) * limite;

        let query = `
      SELECT 
        mi.id_movimiento,
        mi.fecha,
        mi.tipo_movimiento,
        mi.cantidad,
        mi.saldo_anterior,
        mi.saldo_actual,
        mi.observaciones,
        mi.id_factura_venta,
        p.nombre as producto,
        p.marca,
        p.modelo,
        b.nombre as bodega,
        u.nombre as usuario
      FROM movimientos_inventario mi
      JOIN productos p ON mi.id_producto = p.id_producto
      LEFT JOIN bodegas b ON mi.id_bodega = b.id_bodega
      LEFT JOIN usuarios u ON mi.id_usuario = u.id_usuario
      WHERE 1=1
    `;

        const params = [];

        if (filtro) {
            params.push(`%${filtro}%`);
            query += ` AND (
        p.nombre ILIKE $${params.length} OR 
        p.marca ILIKE $${params.length} OR 
        mi.observaciones ILIKE $${params.length}
      )`;
        }

        if (fechaInicio) {
            params.push(fechaInicio);
            query += ` AND mi.fecha >= $${params.length}`;
        }

        if (fechaFin) {
            params.push(fechaFin);
            query += ` AND mi.fecha <= $${params.length}`;
        }

        if (tipo && tipo !== 'todos') {
            params.push(tipo);
            query += ` AND mi.tipo_movimiento = $${params.length}`;
        }

        query += ` ORDER BY mi.fecha DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
        params.push(limite, offset);

        const result = await pool.query(query, params);

        // Obtener total para paginación
        let countQuery = `
      SELECT COUNT(*) as total 
      FROM movimientos_inventario mi
      JOIN productos p ON mi.id_producto = p.id_producto
      WHERE 1=1
    `;

        const countParams = [];
        if (filtro) {
            countParams.push(`%${filtro}%`);
            countQuery += ` AND (
        p.nombre ILIKE $${countParams.length} OR 
        p.marca ILIKE $${countParams.length} OR 
        mi.observaciones ILIKE $${countParams.length}
      )`;
        }

        if (fechaInicio) {
            countParams.push(fechaInicio);
            countQuery += ` AND mi.fecha >= $${countParams.length}`;
        }

        if (fechaFin) {
            countParams.push(fechaFin);
            countQuery += ` AND mi.fecha <= $${countParams.length}`;
        }

        if (tipo && tipo !== 'todos') {
            countParams.push(tipo);
            countQuery += ` AND mi.tipo_movimiento = $${countParams.length}`;
        }

        const countResult = await pool.query(countQuery, countParams);

        res.json({
            success: true,
            data: result.rows,
            total: parseInt(countResult.rows[0].total),
            pagina: parseInt(pagina),
            limite: parseInt(limite)
        });
    } catch (error) {
        console.error('Error obteniendo historial:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener el historial de movimientos'
        });
    }
};

module.exports = {
    obtenerHistorial
};
