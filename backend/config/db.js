const { Pool,types } = require('pg');
require('dotenv').config();

types.setTypeParser(1114, (stringValue) => {
  return new Date(stringValue + 'Z'); 
})

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

pool.on('connect', () => {
  console.log('Conectado a la base de datos PostgreSQL');
});

module.exports = pool;
