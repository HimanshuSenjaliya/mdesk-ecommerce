const { pool } = require('../config/db');

/**
 * Generic table access (CRUD). Every method accepts an optional connection `c`
 * so it can take part in a transaction; it defaults to the shared pool.
 */
class BaseModel {
  constructor(table, columns, jsonColumns = []) {
    this.table = table;
    this.columns = columns;
    this.jsonColumns = jsonColumns;
  }

  _values(data) {
    return this.columns.map(k =>
      this.jsonColumns.includes(k) && data[k] !== undefined ? JSON.stringify(data[k]) : data[k] ?? null);
  }

  async findAll(c = pool) {
    const [rows] = await c.query(`SELECT * FROM ${this.table} ORDER BY id DESC`);
    return rows;
  }

  async findById(id, c = pool) {
    const [[row]] = await c.query(`SELECT * FROM ${this.table} WHERE id = ?`, [id]);
    return row || null;
  }

  async create(data, c = pool) {
    const marks = this.columns.map(() => '?').join(',');
    const [r] = await c.query(`INSERT INTO ${this.table} (${this.columns.join(',')}) VALUES (${marks})`, this._values(data));
    return r.insertId;
  }

  async update(id, data, c = pool) {
    const sets = this.columns.map(k => `${k} = ?`).join(',');
    await c.query(`UPDATE ${this.table} SET ${sets} WHERE id = ?`, [...this._values(data), id]);
  }

  async remove(id, c = pool) {
    await c.query(`DELETE FROM ${this.table} WHERE id = ?`, [id]);
  }
}

module.exports = BaseModel;
