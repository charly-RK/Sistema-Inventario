const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');


// Importar rutas
const authRoutes = require('./routes/auth');
const productosRoutes = require('./routes/productos');
const categoriasRoutes = require('./routes/categorias');
const proveedoresRoutes = require('./routes/proveedores');
const comprasRoutes = require('./routes/compras');
const carritoRoutes = require('./routes/carrito');
const pedidosRoutes = require('./routes/pedidos');

const ventaRoutes = require('./routes/ventas');
const devolucionRoutes = require('./routes/devolucionRoutes');
const clientesRoutes = require('./routes/clientes');
const usuariosRoutes = require('./routes/usuarios');
const notificacionesRoutes = require('./routes/notificaciones');
const dashboardRoutes = require('./routes/dashboard');
const inventarioRoutes = require('./routes/inventario');
const bodegasRoutes = require('./routes/bodegas');
const reportesRoutes = require('./routes/reportes');
const ubicacionesRoutes = require('./routes/ubicaciones');
const historialRoutes = require('./routes/historial');



// Middlewares
const app = express();
app.use(cors());
app.use(express.json());



// Rutas
app.get('/', (req, res) => {
    res.send('API Inventario funcionando');
});

//productos
app.use('/api/productos', productosRoutes);

//categorias
app.use('/api/categorias', categoriasRoutes);

// Proveedores
app.use('/api/proveedores', proveedoresRoutes);

//compras
app.use('/api/compras', comprasRoutes);

app.use('/api/auth', authRoutes);

//carrito
app.use("/api/carrito", carritoRoutes);

//pedidos
app.use("/api/pedidos", pedidosRoutes);

app.use('/api/ventas', ventaRoutes);

app.use('/api/devoluciones', devolucionRoutes);

app.use('/api/clientes', clientesRoutes);

app.use('/api/usuarios', usuariosRoutes);

app.use('/api/notificaciones', notificacionesRoutes);

app.use('/api/dashboard', dashboardRoutes);

app.use('/api/inventario', inventarioRoutes);

app.use('/api/reportes', reportesRoutes);

app.use('/api/bodegas', bodegasRoutes);

app.use('/api/ubicaciones', ubicacionesRoutes);

app.use('/api/historial', historialRoutes);

// Servir archivos estáticos de /uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Auto-verificacion y migracion de base de datos
const { verificarYMigrarBaseDatos } = require('./config/dbAutoMigrate');

// Puerto
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
    await verificarYMigrarBaseDatos();
});
