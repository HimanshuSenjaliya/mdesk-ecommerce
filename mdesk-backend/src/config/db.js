const mysql = require('mysql2/promise');
const env = require('./env');

const pool = mysql.createPool({
  ...env.db,
  port: Number(process.env.DB_PORT || 3306),
  ssl: process.env.DB_SSL === 'true'
    ? { minVersion: 'TLSv1.2', ...(process.env.DB_CA ? { ca: process.env.DB_CA } : {}) }
    : undefined,
  decimalNumbers: true,
  dateStrings: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || (process.env.VERCEL ? 2 : 10))
});

/** Runs fn(connection) inside a DB transaction. Commits on success, rolls back on any error. */
async function tx(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, tx };
