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

// Servir archivos estáticos de /uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Puerto
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
