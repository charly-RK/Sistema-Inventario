-- Database Initialization Script for PostgreSQL
-- Run as postgres superuser:
-- psql -U postgres -f BaseDatos/init_database.sql

SELECT 'CREATE DATABASE inventario3'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'inventario3')\gexec

\c inventario3;

COMMENT ON DATABASE inventario3 IS 'Inventory and Stock Management System Database';
