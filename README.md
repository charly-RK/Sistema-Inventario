# Sistema de Inventario y Stock

A fullstack enterprise inventory, warehouse, and sales management system developed with Node.js, Express, PostgreSQL, React 18, and TypeScript.

---

## Key Features

- **Multi-Warehouse Inventory**: Stock tracking across central storage, transit hubs, and retail display vitrines.
- **Inter-Warehouse Transfers**: Atomic inventory movement managed via PostgreSQL stored procedures with immutable audit logging (Kardex).
- **Sales & Credit Processing**: Cash, wire transfer, card, and installment-based credit sales with automatic schedule calculations.
- **Supplier Purchasing**: Inbound invoice registration, cost tracking, and stock increment workflows.
- **Automated Stock Alerts**: Real-time low-stock triggers delivering notifications directly to administrative dashboards.
- **Customer Storefront**: Online catalog, shopping cart, and customer order workflows.
- **Role-Based Access Control**: Granular permission boundaries for Administrators, Employees, and Customers.
- **Security Protections**: BCRYPT password encryption, JWT authorization, brute-force login throttling, and client-side storage encryption.

---

## Technology Stack

### Backend
- **Runtime**: Node.js 18+ / 20+
- **Framework**: Express.js 5.x
- **Database**: PostgreSQL 12+ (Connection pool via `pg`)
- **Authentication**: JWT (`jsonwebtoken`) and BCRYPT (`bcrypt`)
- **File Uploads**: Multer
- **Email Service**: Nodemailer

### Frontend
- **Framework**: React 18 + TypeScript
- **Tooling**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI (shadcn/ui primitives), Lucide React
- **State & Data**: TanStack Query (React Query)
- **Reporting & Exports**: jsPDF, jsPDF-AutoTable, XLSX

---

## Getting Started

### Prerequisites

- Node.js 18 or higher with npm.
- PostgreSQL 12 or higher installed and running.

### 1. Database Setup

The backend features **automated database migration on startup**. You can choose any of the following approaches:

- **Option A - Automatic on Backend Start**:
  Configure your `.env` in `backend/` and start the server (`npm run dev`). If tables are not detected in PostgreSQL, `BaseDatos/schema.sql` is applied automatically.

- **Option B - Dedicated npm Script**:
  Run the initialization runner which ensures the database exists and applies the schema:
  ```bash
  cd backend
  npm run db:init
  ```

- **Option C - Direct psql CLI**:
  ```bash
  # 1. Create the database
  psql -U postgres -f BaseDatos/init_database.sql

  # 2. Run the schema and seed data
  psql -U postgres -d inventario3 -f BaseDatos/schema.sql
  ```

### 2. Backend Setup

```bash
cd backend

# Copy environment configuration
cp .env.example .env

# Edit .env with your PostgreSQL credentials
# DB_HOST=localhost
# DB_USER=postgres
# DB_PASSWORD=your_password
# DB_NAME=inventario3
# DB_PORT=5432
# JWT_SECRET=your_secure_secret_key

# Install dependencies
npm install

# Start development server
npm run dev
```

The API server will listen on `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd frontend

# Copy environment configuration
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend application will be accessible at `http://localhost:8080`.

---

## Default Credentials

The database seed provides default accounts for testing:

| Role          | Email                  | Password    | Access Level             |
|---------------|------------------------|-------------|--------------------------|
| Administrator | admin@inventario.local | password123 | Full system privileges   |

---

## Project Structure

```
Sistema-Inventario/
|-- BaseDatos/           # PostgreSQL initialization and complete schema DDL
|-- backend/             # Express API server, controllers, models, and routes
|-- frontend/            # React + TypeScript single page application
|-- docs/                # Technical architecture guide and specifications
|-- .env.example         # Root environment variables template
|-- .gitignore           # Git ignore rules
`-- README.md            # Project documentation
```

---

## Technical Documentation

For in-depth details on system design, database schemas, stored procedures, and security safeguards, see [docs/architecture.md](docs/architecture.md).

---

## License

This project is open-source and distributed under the MIT License.
