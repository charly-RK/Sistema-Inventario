/**
 * Standalone Database Initialization & Migration Runner
 * Creates the database if it doesn't exist and applies BaseDatos/schema.sql.
 * Run via: npm run db:init
 */

require('dotenv').config();
const { Client, Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  const dbUser = process.env.DB_USER || 'postgres';
  const dbPassword = process.env.DB_PASSWORD || '';
  const dbHost = process.env.DB_HOST || 'localhost';
  const dbPort = process.env.DB_PORT || 5432;
  const targetDb = process.env.DB_NAME || 'inventario3';

  console.log(`[Database Init] Connecting to PostgreSQL at ${dbHost}:${dbPort}...`);

  // Step 1: Connect to default postgres DB to ensure target database exists
  const adminClient = new Client({
    user: dbUser,
    password: dbPassword,
    host: dbHost,
    port: dbPort,
    database: 'postgres',
  });

  try {
    await adminClient.connect();
    const res = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDb]
    );

    if (res.rowCount === 0) {
      console.log(`[Database Init] Creating database "${targetDb}"...`);
      // Database names cannot be parameterized in CREATE DATABASE
      const safeDbName = targetDb.replace(/[^a-zA-Z0-9_]/g, '');
      await adminClient.query(`CREATE DATABASE "${safeDbName}" WITH ENCODING 'UTF8'`);
      console.log(`[Database Init] Database "${safeDbName}" created successfully.`);
    } else {
      console.log(`[Database Init] Database "${targetDb}" already exists.`);
    }
  } catch (err) {
    console.error(`[Database Init] Warning while verifying database existence:`, err.message);
  } finally {
    await adminClient.end();
  }

  // Step 2: Connect to target database and apply schema.sql
  console.log(`[Database Init] Connecting to "${targetDb}" to apply schema...`);
  const pool = new Pool({
    user: dbUser,
    password: dbPassword,
    host: dbHost,
    port: dbPort,
    database: targetDb,
  });

  try {
    const schemaPath = path.resolve(__dirname, '../../BaseDatos/schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at: ${schemaPath}`);
    }

    console.log(`[Database Init] Reading schema from ${schemaPath}...`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    await pool.query(schemaSql);
    console.log(`[Database Init] Schema, triggers, procedures, and seed data applied successfully.`);
  } catch (err) {
    console.error(`[Database Init] Error applying schema:`, err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };
