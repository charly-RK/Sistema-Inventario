-- Inventory and Stock Management System Database Schema
-- Database Engine: PostgreSQL 12+
-- Database: inventario3

-- =======================================
-- ROLES
-- =======================================
CREATE TABLE IF NOT EXISTS roles (
    id_rol SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    permisos JSONB DEFAULT '{}',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =======================================
-- USUARIOS
-- =======================================
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    contraseña VARCHAR(255) NOT NULL,
    contrasena VARCHAR(255) GENERATED ALWAYS AS (contraseña) STORED,
    id_rol INT NOT NULL REFERENCES roles(id_rol),
    cedula_ruc VARCHAR(20) UNIQUE,
    telefono VARCHAR(20),
    direccion TEXT,
    avatar_url TEXT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado BOOLEAN DEFAULT TRUE,
    modo_oscuro BOOLEAN DEFAULT FALSE,
    intentos_fallidos INT DEFAULT 0,
    bloqueo_hasta TIMESTAMP NULL,
    reset_token VARCHAR(255),
    reset_expira TIMESTAMP
);

-- =======================================
-- CATEGORIAS
-- =======================================
CREATE TABLE IF NOT EXISTS categorias (
    id_categoria SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT
);

-- =======================================
-- PROVEEDORES
-- =======================================
CREATE TABLE IF NOT EXISTS proveedores (
    id_proveedor SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    ruc VARCHAR(13) UNIQUE NOT NULL,
    direccion TEXT,
    telefono VARCHAR(20),
    correo VARCHAR(150),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado BOOLEAN DEFAULT TRUE,
    tipo_proveedor VARCHAR(20) DEFAULT 'nacional' CHECK (tipo_proveedor IN ('nacional','importador','internacional'))
);

-- =======================================
-- PRODUCTOS
-- =======================================
CREATE TABLE IF NOT EXISTS productos (
    id_producto SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    precio NUMERIC(10,2) NOT NULL,
    descripcion TEXT,
    cantidad_disponible INT DEFAULT 0 CHECK (cantidad_disponible >= 0),
    stock_minimo INT DEFAULT 10 CHECK (stock_minimo >= 0),
    foto_url TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =======================================
-- IMAGENES PRODUCTOS
-- =======================================
CREATE TABLE IF NOT EXISTS productos_imagenes (
    id_imagen SERIAL PRIMARY KEY,
    id_producto INT NOT NULL REFERENCES productos(id_producto) ON DELETE CASCADE,
    url TEXT NOT NULL,
    orden INT DEFAULT 1
);

-- =======================================
-- PRODUCTOS - CATEGORIAS
-- =======================================
CREATE TABLE IF NOT EXISTS productos_categorias (
    id_producto INT NOT NULL REFERENCES productos(id_producto) ON DELETE CASCADE,
    id_categoria INT NOT NULL REFERENCES categorias(id_categoria) ON DELETE CASCADE,
    PRIMARY KEY (id_producto, id_categoria)
);

-- =======================================
-- PRODUCTOS - PROVEEDORES
-- =======================================
CREATE TABLE IF NOT EXISTS productos_proveedores (
    id_producto INT NOT NULL REFERENCES productos(id_producto) ON DELETE CASCADE,
    id_proveedor INT NOT NULL REFERENCES proveedores(id_proveedor) ON DELETE CASCADE,
    codigo_proveedor VARCHAR(100),
    precio_compra NUMERIC(10,2),
    PRIMARY KEY (id_producto, id_proveedor)
);

-- =======================================
-- BODEGAS
-- =======================================
CREATE TABLE IF NOT EXISTS bodegas (
    id_bodega SERIAL PRIMARY KEY,
    nombre VARCHAR(100) UNIQUE NOT NULL,
    tipo VARCHAR(20) DEFAULT 'bodega' CHECK (tipo IN ('bodega','exhibicion','transito')),
    descripcion TEXT,
    capacidad_maxima INT,
    estado BOOLEAN DEFAULT TRUE
);

-- =======================================
-- INVENTARIO BODEGA
-- =======================================
CREATE TABLE IF NOT EXISTS inventario_bodega (
    id_bodega INT REFERENCES bodegas(id_bodega) ON DELETE CASCADE,
    id_producto INT REFERENCES productos(id_producto) ON DELETE CASCADE,
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    PRIMARY KEY (id_bodega, id_producto)
);

-- =======================================
-- TRASLADOS ENTRE BODEGAS
-- =======================================
CREATE TABLE IF NOT EXISTS traslados (
    id_traslado SERIAL PRIMARY KEY,
    id_producto INT NOT NULL REFERENCES productos(id_producto),
    id_bodega_origen INT NOT NULL REFERENCES bodegas(id_bodega),
    id_bodega_destino INT NOT NULL REFERENCES bodegas(id_bodega),
    cantidad INT NOT NULL CHECK (cantidad > 0),
    observaciones TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_usuario INT REFERENCES usuarios(id_usuario),
    estado VARCHAR(20) DEFAULT 'completado' CHECK (estado IN ('pendiente','en_transito','completado','cancelado'))
);

-- =======================================
-- CLIENTES
-- =======================================
CREATE TABLE IF NOT EXISTS clientes (
    id_cliente SERIAL PRIMARY KEY,
    id_usuario INT REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100),
    cedula_ruc VARCHAR(20) UNIQUE NOT NULL,
    direccion TEXT,
    telefono VARCHAR(20),
    correo VARCHAR(150),
    tipo_cliente VARCHAR(20) DEFAULT 'persona' CHECK (tipo_cliente IN ('persona','empresa')),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =======================================
-- CARRITO
-- =======================================
CREATE TABLE IF NOT EXISTS carrito (
    id_carrito SERIAL PRIMARY KEY,
    id_usuario INT UNIQUE NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS carrito_detalle (
    id_detalle SERIAL PRIMARY KEY,
    id_carrito INT NOT NULL REFERENCES carrito(id_carrito) ON DELETE CASCADE,
    id_producto INT NOT NULL REFERENCES productos(id_producto) ON DELETE CASCADE,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10,2) NOT NULL,
    UNIQUE (id_carrito, id_producto)
);

-- =======================================
-- PEDIDOS
-- =======================================
CREATE TABLE IF NOT EXISTS pedidos (
    id_pedido SERIAL PRIMARY KEY,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario),
    id_cliente INT REFERENCES clientes(id_cliente),
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total NUMERIC(10,2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente','aprobado','rechazado','enviado','entregado','cancelado')),
    metodo_pago VARCHAR(50) DEFAULT 'efectivo',
    direccion_envio TEXT,
    telefono_contacto VARCHAR(20),
    observaciones TEXT
);

CREATE TABLE IF NOT EXISTS pedido_detalle (
    id_detalle_pedido SERIAL PRIMARY KEY,
    id_pedido INT NOT NULL REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    id_producto INT NOT NULL REFERENCES productos(id_producto),
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL
);

-- =======================================
-- FACTURAS COMPRAS (PROVEEDORES)
-- =======================================
CREATE TABLE IF NOT EXISTS facturas_compras (
    id_factura_compra SERIAL PRIMARY KEY,
    numero_factura VARCHAR(50) UNIQUE NOT NULL,
    id_proveedor INT NOT NULL REFERENCES proveedores(id_proveedor),
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario),
    fecha_emision DATE NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subtotal NUMERIC(10,2) NOT NULL,
    iva NUMERIC(10,2) DEFAULT 0,
    total NUMERIC(10,2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'pagada' CHECK (estado IN ('pendiente','pagada','anulada')),
    observaciones TEXT
);

CREATE TABLE IF NOT EXISTS facturas_compras_detalle (
    id_detalle_compra SERIAL PRIMARY KEY,
    id_factura_compra INT NOT NULL REFERENCES facturas_compras(id_factura_compra) ON DELETE CASCADE,
    id_producto INT NOT NULL REFERENCES productos(id_producto),
    id_bodega INT NOT NULL REFERENCES bodegas(id_bodega),
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL
);

-- =======================================
-- FACTURAS VENTAS (CLIENTES)
-- =======================================
CREATE TABLE IF NOT EXISTS facturas_ventas (
    id_factura_venta SERIAL PRIMARY KEY,
    numero_factura VARCHAR(50) UNIQUE NOT NULL,
    id_cliente INT NOT NULL REFERENCES clientes(id_cliente),
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario),
    id_pedido INT REFERENCES pedidos(id_pedido),
    fecha_emision TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subtotal NUMERIC(10,2) NOT NULL,
    descuento NUMERIC(10,2) DEFAULT 0,
    iva NUMERIC(10,2) DEFAULT 0,
    total NUMERIC(10,2) NOT NULL,
    metodo_pago VARCHAR(20) DEFAULT 'efectivo' CHECK (metodo_pago IN ('efectivo','transferencia','tarjeta','credito')),
    estado VARCHAR(20) DEFAULT 'completada' CHECK (estado IN ('completada','anulada','pendiente')),
    observaciones TEXT
);

CREATE TABLE IF NOT EXISTS facturas_ventas_detalle (
    id_detalle_venta SERIAL PRIMARY KEY,
    id_factura_venta INT NOT NULL REFERENCES facturas_ventas(id_factura_venta) ON DELETE CASCADE,
    id_producto INT NOT NULL REFERENCES productos(id_producto),
    id_bodega INT NOT NULL REFERENCES bodegas(id_bodega),
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL
);

-- =======================================
-- VENTAS A CREDITO
-- =======================================
CREATE TABLE IF NOT EXISTS ventas_credito (
    id_credito SERIAL PRIMARY KEY,
    id_factura_venta INT UNIQUE NOT NULL REFERENCES facturas_ventas(id_factura_venta) ON DELETE CASCADE,
    monto_total NUMERIC(10,2) NOT NULL,
    monto_pagado NUMERIC(10,2) DEFAULT 0,
    saldo_pendiente NUMERIC(10,2) NOT NULL,
    numero_cuotas INT NOT NULL DEFAULT 1,
    frecuencia_pago VARCHAR(20) DEFAULT 'mensual' CHECK (frecuencia_pago IN ('semanal','quincenal','mensual')),
    fecha_vencimiento DATE NOT NULL,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente','parcial','pagado','vencido'))
);

CREATE TABLE IF NOT EXISTS cuotas_credito (
    id_cuota SERIAL PRIMARY KEY,
    id_credito INT NOT NULL REFERENCES ventas_credito(id_credito) ON DELETE CASCADE,
    numero_cuota INT NOT NULL,
    monto NUMERIC(10,2) NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    fecha_pago TIMESTAMP,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente','pagado','vencido')),
    metodo_pago VARCHAR(20),
    observaciones TEXT
);

-- =======================================
-- DEVOLUCIONES
-- =======================================
CREATE TABLE IF NOT EXISTS devoluciones (
    id_devolucion SERIAL PRIMARY KEY,
    id_factura_venta INT NOT NULL REFERENCES facturas_ventas(id_factura_venta),
    id_producto INT NOT NULL REFERENCES productos(id_producto),
    id_bodega INT NOT NULL REFERENCES bodegas(id_bodega),
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario),
    cantidad INT NOT NULL CHECK (cantidad > 0),
    motivo TEXT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) DEFAULT 'aprobada' CHECK (estado IN ('pendiente','aprobada','rechazada'))
);

-- =======================================
-- NOTIFICACIONES
-- =======================================
CREATE TABLE IF NOT EXISTS notificaciones (
    id_notificacion SERIAL PRIMARY KEY,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    mensaje TEXT NOT NULL,
    tipo VARCHAR(20) DEFAULT 'info' CHECK (tipo IN ('info','warning','success','error')),
    leida BOOLEAN DEFAULT FALSE,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =======================================
-- CONFIGURACION ADMIN
-- =======================================
CREATE TABLE IF NOT EXISTS configuracion_admin (
    id_config SERIAL PRIMARY KEY,
    clave VARCHAR(100) UNIQUE NOT NULL,
    valor TEXT NOT NULL,
    descripcion TEXT,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =======================================
-- MOVIMIENTOS INVENTARIO (KARDEX)
-- =======================================
CREATE TABLE IF NOT EXISTS movimientos_inventario (
    id_movimiento SERIAL PRIMARY KEY,
    id_producto INT NOT NULL REFERENCES productos(id_producto),
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario),
    id_bodega INT NOT NULL REFERENCES bodegas(id_bodega),
    id_factura_compra INT REFERENCES facturas_compras(id_factura_compra),
    id_factura_venta INT REFERENCES facturas_ventas(id_factura_venta),
    id_traslado INT REFERENCES traslados(id_traslado),
    id_devolucion INT REFERENCES devoluciones(id_devolucion),
    tipo_movimiento VARCHAR(30) NOT NULL CHECK (tipo_movimiento IN ('compra','venta','traslado_salida','traslado_entrada','devolucion_cliente','devolucion_proveedor','ajuste_positivo','ajuste_negativo')),
    cantidad INT NOT NULL,
    saldo_anterior INT NOT NULL,
    saldo_actual INT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observaciones TEXT
);

-- =======================================
-- FUNCIONES Y PROCEDIMIENTOS ALMACENADOS
-- =======================================
CREATE OR REPLACE FUNCTION realizar_traslado_bodegas(
    p_id_producto INT,
    p_id_bodega_origen INT,
    p_id_bodega_destino INT,
    p_cantidad INT,
    p_observaciones TEXT,
    p_id_usuario INT
) RETURNS BOOLEAN AS $$
DECLARE
    v_stock_origen INT;
    v_stock_destino INT;
    v_id_traslado INT;
BEGIN
    SELECT COALESCE(stock, 0) INTO v_stock_origen
    FROM inventario_bodega 
    WHERE id_bodega = p_id_bodega_origen AND id_producto = p_id_producto;
    
    IF v_stock_origen < p_cantidad THEN
        RAISE EXCEPTION 'Stock insuficiente en bodega origen. Disponible: %, Solicitado: %', v_stock_origen, p_cantidad;
    END IF;
    
    SELECT COALESCE(stock, 0) INTO v_stock_destino
    FROM inventario_bodega 
    WHERE id_bodega = p_id_bodega_destino AND id_producto = p_id_producto;
    
    INSERT INTO traslados (
        id_producto, id_bodega_origen, id_bodega_destino, 
        cantidad, observaciones, id_usuario, estado
    ) VALUES (
        p_id_producto, p_id_bodega_origen, p_id_bodega_destino,
        p_cantidad, p_observaciones, p_id_usuario, 'completado'
    ) RETURNING id_traslado INTO v_id_traslado;
    
    UPDATE inventario_bodega 
    SET stock = stock - p_cantidad
    WHERE id_bodega = p_id_bodega_origen AND id_producto = p_id_producto;
    
    INSERT INTO inventario_bodega (id_bodega, id_producto, stock)
    VALUES (p_id_bodega_destino, p_id_producto, p_cantidad)
    ON CONFLICT (id_bodega, id_producto)
    DO UPDATE SET stock = inventario_bodega.stock + p_cantidad;
    
    INSERT INTO movimientos_inventario (
        id_producto, id_usuario, id_bodega, id_traslado,
        tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones
    ) VALUES (
        p_id_producto, p_id_usuario, p_id_bodega_origen, v_id_traslado,
        'traslado_salida', p_cantidad, v_stock_origen, v_stock_origen - p_cantidad,
        'Traslado a otra bodega: ' || COALESCE(p_observaciones, '')
    );
    
    INSERT INTO movimientos_inventario (
        id_producto, id_usuario, id_bodega, id_traslado,
        tipo_movimiento, cantidad, saldo_anterior, saldo_actual, observaciones
    ) VALUES (
        p_id_producto, p_id_usuario, p_id_bodega_destino, v_id_traslado,
        'traslado_entrada', p_cantidad, COALESCE(v_stock_destino, 0), COALESCE(v_stock_destino, 0) + p_cantidad,
        'Traslado desde otra bodega: ' || COALESCE(p_observaciones, '')
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Trigger para verificacion de stock bajo
CREATE OR REPLACE FUNCTION verificar_stock_bajo()
RETURNS TRIGGER AS $$
DECLARE
    admin_id INTEGER;
BEGIN
    IF NEW.cantidad_disponible <= NEW.stock_minimo AND (OLD.cantidad_disponible > NEW.stock_minimo OR OLD.cantidad_disponible IS NULL) THEN
        FOR admin_id IN SELECT id_usuario FROM usuarios WHERE id_rol = 1 LOOP
            INSERT INTO notificaciones (id_usuario, mensaje, tipo, fecha)
            VALUES (
                admin_id,
                'ALERTA: El producto "' || NEW.nombre || '" tiene stock bajo (' || NEW.cantidad_disponible || ' unidades).',
                'warning',
                NOW()
            );
        END LOOP;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_notificacion_stock ON productos;

CREATE TRIGGER trigger_notificacion_stock
AFTER UPDATE OF cantidad_disponible ON productos
FOR EACH ROW
EXECUTE FUNCTION verificar_stock_bajo();

-- =======================================
-- DATOS SEMILLA (SEED DATA)
-- Default password: password123 (BCRYPT)
-- =======================================
INSERT INTO roles (id_rol, nombre, descripcion, permisos) VALUES 
(1, 'administrador', 'Administrador del sistema con todos los permisos', '{"usuarios": ["crear", "leer", "actualizar", "eliminar"], "productos": ["crear", "leer", "actualizar", "eliminar"], "ventas": ["crear", "leer", "actualizar", "eliminar"], "reportes": ["leer"]}'),
(2, 'empleado', 'Empleado con permisos operativos', '{"productos": ["leer", "actualizar"], "ventas": ["crear", "leer"]}'),
(3, 'cliente', 'Cliente del sistema para tienda y pedidos', '{"productos": ["leer"], "carrito": ["crear", "leer", "actualizar", "eliminar"]}')
ON CONFLICT (id_rol) DO UPDATE SET nombre = EXCLUDED.nombre, permisos = EXCLUDED.permisos;

SELECT setval('roles_id_rol_seq', (SELECT MAX(id_rol) FROM roles));

INSERT INTO bodegas (id_bodega, nombre, tipo, descripcion) VALUES 
(1, 'Bodega Principal', 'bodega', 'Bodega central de almacenamiento'),
(2, 'Exhibicion Tienda', 'exhibicion', 'Productos en exhibicion en piso de venta'),
(3, 'Bodega Secundaria', 'bodega', 'Bodega de reserva y sobrestock'),
(4, 'Exhibicion Vitrina', 'exhibicion', 'Productos en vitrina de exhibicion principal')
ON CONFLICT (id_bodega) DO NOTHING;

SELECT setval('bodegas_id_bodega_seq', (SELECT MAX(id_bodega) FROM bodegas));

INSERT INTO categorias (id_categoria, nombre, descripcion) VALUES 
(1, 'Laptops y Portatiles', 'Equipos portatiles y accesorios de movilidad'),
(2, 'Smartphones y Tablets', 'Dispositivos moviles y accesorios inteligentes'),
(3, 'Componentes de PC', 'Tarjetas graficas, procesadores, memorias y fuentes'),
(4, 'Perifericos', 'Teclados, mouse, auriculares y monitores'),
(5, 'Redes y Conectividad', 'Routers, switches y cables de red')
ON CONFLICT (id_categoria) DO NOTHING;

SELECT setval('categorias_id_categoria_seq', (SELECT MAX(id_categoria) FROM categorias));

-- Usuario Administrador Inicial (password: password123)
INSERT INTO usuarios (id_usuario, nombre, correo, contraseña, id_rol, cedula_ruc, telefono, direccion, estado) VALUES
(1, 'Administrador General', 'admin@inventario.local', '$2b$10$e8Tj4p0FwQsm1kI3Zc5DzeL2l9Fbv0V4q8O3z8uR9j7v2n1j4Fv6e', 1, '1700000001', '0999999999', 'Av. Central 123', true)
ON CONFLICT (correo) DO NOTHING;

SELECT setval('usuarios_id_usuario_seq', (SELECT MAX(id_usuario) FROM usuarios));

INSERT INTO configuracion_admin (clave, valor, descripcion) VALUES 
('nombre_empresa', 'Sistema de Inventario RK', 'Nombre comercial de la empresa'),
('iva_porcentaje', '15', 'Porcentaje de IVA aplicado a las ventas'),
('moneda_simbolo', '$', 'Simbolo de moneda principal'),
('stock_alerta_general', '5', 'Umbral minimo de stock para alertas globales')
ON CONFLICT (clave) DO NOTHING;
