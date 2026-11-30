# Architecture and Technical Documentation

## 1. System Overview

Sistema de Inventario y Stock is a fullstack web platform for inventory tracking, warehouse logistics, multi-channel product sales, supplier purchasing, accounts receivable (credit sales), and real-time stock alert management.

The application is architected as a decoupled Client-Server system:
- **Frontend**: Single Page Application (SPA) built with React 18, TypeScript, Vite, Tailwind CSS, and Radix UI components (shadcn/ui).
- **Backend**: RESTful API server developed in Node.js with Express and PostgreSQL connection pooling (`pg`).
- **Database Engine**: PostgreSQL relational database with transactional consistency, foreign key constraints, triggers for low-stock automated alerts, and stored procedures for inter-warehouse inventory transfers.

## 2. Architecture Diagram

```mermaid
graph TD
    Client["Browser Client (React + Vite SPA)"]
    AuthService["Auth & Secure Storage (Crypto-JS)"]
    Router["Express REST API (backend/server.js)"]
    AuthMW["Auth Middleware (JWT Verification)"]
    Controllers["API Controllers (backend/controllers/*)"]
    Models["Data Models & Query Handlers (backend/models/*)"]
    Postgres[("PostgreSQL Database (inventario3)")]
    MailService["Nodemailer Email Service"]
    Uploads["Local Uploads File Storage"]

    Client -->|HTTP / JSON Requests| Router
    Client --> AuthService
    Router --> AuthMW
    AuthMW --> Controllers
    Controllers --> Models
    Controllers --> MailService
    Controllers --> Uploads
    Models -->|Parameterized SQL Pool| Postgres
```

## 3. Security Architecture

### 3.1 Authentication & Token Lifecycle
- User authentication uses JSON Web Tokens (JWT) signed with HMAC-SHA256.
- Passwords are encrypted using native BCRYPT algorithm (`bcrypt.hash(password, 10)`).
- Tokens carry user identity, assigned role (`administrador`, `empleado`, `cliente`), and granular permission sets.
- Tokens expire after 8 hours (`expiresIn: '8h'`).

### 3.2 Brute-Force Protection
- Failed login attempts are tracked per user account (`intentos_fallidos`).
- After 5 consecutive failed attempts, the account is temporarily locked for 10 minutes (`bloqueo_hasta`).
- Successful logins reset failed attempt counters to zero.

### 3.3 Role-Based Access Control (RBAC)
The database models 3 default system roles:
- **Administrador**: Full system access (product catalog, warehouses, user administration, financial reports, settings).
- **Empleado**: Operational management (inventory viewing, stock transfers, in-store sales registration).
- **Cliente**: Customer portal (product catalog browsing, shopping cart, purchase order history).

### 3.4 Data Integrity & Parameterized Queries
- All backend database operations use parameterized queries (`$1, $2, ...`) via `node-postgres` (`pg`), preventing SQL injection attacks.
- Inter-warehouse transfers execute through an atomic stored procedure (`realizar_traslado_bodegas`), ensuring balance consistency across source and target warehouses.

## 4. Database Architecture

### 4.1 Relational Entity-Relationship Diagram

```mermaid
erDiagram
    roles ||--o{ usuarios : assigns
    usuarios ||--o{ clientes : associates
    usuarios ||--o{ facturas_ventas : processes
    usuarios ||--o{ facturas_compras : registers
    usuarios ||--o{ carrito : owns
    usuarios ||--o{ pedidos : places
    usuarios ||--o{ notificaciones : receives

    proveedores ||--o{ facturas_compras : supplies
    proveedores ||--o{ productos_proveedores : links
    productos ||--o{ productos_proveedores : links

    categorias ||--o{ productos_categorias : categorizes
    productos ||--o{ productos_categorias : categorizes
    productos ||--o{ productos_imagenes : displays

    bodegas ||--o{ inventario_bodega : stores
    productos ||--o{ inventario_bodega : stocked_in

    facturas_ventas ||--o{ facturas_ventas_detalle : contains
    facturas_ventas ||--o{ ventas_credito : generates
    ventas_credito ||--o{ cuotas_credito : schedules

    facturas_compras ||--o{ facturas_compras_detalle : contains
    pedidos ||--o{ pedido_detalle : contains
    carrito ||--o{ carrito_detalle : contains
```

### 4.2 Core Database Tables (`BaseDatos/schema.sql`)

| Table Name | Purpose | Key Relationships |
|---|---|---|
| `roles` | System authorization profiles | Referenced by `usuarios` |
| `usuarios` | System operators, admins, and clients | References `roles` |
| `categorias` | Product taxonomy and grouping | Joined via `productos_categorias` |
| `proveedores` | Commercial suppliers | Referenced by `facturas_compras` |
| `productos` | Inventory items, specs, pricing, and stock | Master item catalog |
| `bodegas` | Warehouses and store display locations | Stores inventory records |
| `inventario_bodega` | Per-warehouse stock levels | Composite key (`id_bodega`, `id_producto`) |
| `traslados` | Inter-warehouse inventory transfers | Audited via stored procedure |
| `clientes` | Commercial and individual buyers | Referenced by `facturas_ventas` |
| `facturas_compras` | Inbound supplier invoices | Detail in `facturas_compras_detalle` |
| `facturas_ventas` | Outbound sales receipts and invoices | Detail in `facturas_ventas_detalle` |
| `ventas_credito` | Credit payment schedules and installments | Installments in `cuotas_credito` |
| `movimientos_inventario`| Immutable audit log (Kardex) | Tracks all stock fluctuations |
| `notificaciones` | Automated alerts (e.g. low stock alerts) | Delivered to administrators |

## 5. API Routing Architecture

The Express server routes are mounted under `/api`:

| Base Route | Handler | Purpose |
|---|---|---|
| `/api/auth` | `backend/routes/auth.js` | User registration, login, password recovery |
| `/api/productos` | `backend/routes/productos.js` | Product CRUD and image gallery management |
| `/api/categorias` | `backend/routes/categorias.js` | Category taxonomy endpoints |
| `/api/proveedores` | `backend/routes/proveedores.js` | Supplier registration and lookup |
| `/api/bodegas` | `backend/routes/bodegas.js` | Warehouse management |
| `/api/inventario` | `backend/routes/inventario.js` | Global stock queries and balance checks |
| `/api/compras` | `backend/routes/compras.js` | Supplier purchase invoice processing |
| `/api/ventas` | `backend/routes/ventas.js` | Cash and credit sales checkout |
| `/api/pedidos` | `backend/routes/pedidos.js` | Online customer orders |
| `/api/carrito` | `backend/routes/carrito.js` | Customer shopping cart persistence |
| `/api/reportes` | `backend/routes/reportes.js` | Sales, movements, and stock analytics |
| `/api/notificaciones`| `backend/routes/notificaciones.js`| System alerts and stock warnings |
| `/api/usuarios` | `backend/routes/usuarios.js` | User administration and profile management |

## 6. Directory Structure

```
Sistema-Inventario/
|-- BaseDatos/
|   |-- init_database.sql        # Standalone database creation script
|   `-- schema.sql               # Complete PostgreSQL DDL, triggers, and seed data
|-- backend/
|   |-- config/                  # Database connection pool (pg)
|   |-- controllers/             # Business logic controllers
|   |-- middlewares/             # JWT and role validation middleware
|   |-- models/                  # SQL query models and transactions
|   |-- routes/                  # Express route definitions
|   |-- utils/                   # Nodemailer email sender and helpers
|   |-- uploads/                 # Uploaded files storage (.gitkeep)
|   |-- .env.example             # Backend environment template
|   |-- package.json             # Backend dependencies and scripts
|   |-- README.md                # Backend technical guide
|   `-- server.js                # Express application entry point
|-- frontend/
|   |-- public/                  # Static assets and icons
|   |-- src/
|   |   |-- components/          # Reusable UI widgets and Shadcn components
|   |   |-- context/             # React Context providers (Cart, Auth)
|   |   |-- hooks/               # Custom React hooks (session timeout, notifications)
|   |   |-- pages/               # Admin pages and online store views
|   |   |-- services/            # API client modules with centralized base URL
|   |   |-- types/               # TypeScript interfaces and type definitions
|   |   `-- utils/               # Storage crypto utilities
|   |-- .env.example             # Frontend environment template
|   |-- package.json             # Frontend dependencies and Vite configuration
|   |-- README.md                # Frontend technical guide
|   `-- vite.config.ts           # Vite build settings
|-- docs/
|   |-- especificaciones/        # Requirement specifications and use case PDFs
|   `-- architecture.md          # Technical documentation and architecture
|-- .env.example                 # Root environment template
|-- .gitignore                   # Version control ignore configuration
`-- README.md                    # Project documentation
```
