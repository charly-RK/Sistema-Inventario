# Backend - Sistema de Inventario API

RESTful API backend developed with Node.js, Express, and PostgreSQL.

## Architecture

- **Database**: PostgreSQL (connection pool via `pg`)
- **Authentication**: JWT with bcrypt password hashing
- **File Uploads**: Multer
- **Email Service**: Nodemailer

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   ```

3. Initialize database (automatic or manual):
   - **Automatic**: When starting the backend (`npm run dev`), it automatically detects if tables exist and runs `BaseDatos/schema.sql`.
   - **Standalone Command**: You can also run the initialization script directly:
     ```bash
     npm run db:init
     ```
   - **Manual (psql)**:
     ```bash
     psql -U postgres -f ../BaseDatos/init_database.sql
     psql -U postgres -d inventario3 -f ../BaseDatos/schema.sql
     ```

4. Run development server:
   ```bash
   npm run dev
   ```

5. Run in production:
   ```bash
   npm start
   ```
