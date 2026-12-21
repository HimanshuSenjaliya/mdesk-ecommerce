const { pool } = require('../config/db');

module.exports = {
  async get(key, c = pool) {
    const [[row]] = await c.query('SELECT value FROM settings WHERE `key` = ?', [key]);
    return row ? row.value : null;
  },
  async set(key, value, c = pool) {
    await c.query('UPDATE settings SET value = ? WHERE `key` = ?', [value, key]);
  }
};
