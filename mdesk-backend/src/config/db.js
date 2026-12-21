const mysql = require('mysql2/promise');
const env = require('./env');

const pool = mysql.createPool({ ...env.db, decimalNumbers: true, dateStrings: true, connectionLimit: 10 });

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
