/**
 * Automatic Database Migration Checker
 * Inspects if core tables exist upon server startup.
 * If tables are missing, it automatically loads and applies BaseDatos/schema.sql.
 */

const fs = require('fs');
const path = require('path');
const pool = require('./db');

const verificarYMigrarBaseDatos = async () => {
  try {
    const checkTable = await pool.query("SELECT to_regclass('public.usuarios') AS existe");
    if (!checkTable.rows[0].existe) {
      console.log('[AutoMigrate] Tablas no detectadas en la base de datos. Aplicando schema.sql inicial...');
      const schemaPath = path.resolve(__dirname, '../../BaseDatos/schema.sql');
      if (fs.existsSync(schemaPath)) {
        const sql = fs.readFileSync(schemaPath, 'utf8');
        await pool.query(sql);
        console.log('[AutoMigrate] Migracion inicial ejecutada exitosamente con roles, tablas y datos semilla.');
      } else {
        console.warn(`[AutoMigrate] No se encontro el archivo schema.sql en: ${schemaPath}`);
      }
    } else {
      console.log('[AutoMigrate] Base de datos verificada. Estructura de tablas lista.');
    }
  } catch (error) {
    console.error('[AutoMigrate] Aviso al verificar estado de la base de datos:', error.message);
  }
};

module.exports = { verificarYMigrarBaseDatos };
