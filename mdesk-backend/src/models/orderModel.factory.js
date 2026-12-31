const { pool } = require('../config/db');

/**
 * Sale orders and purchase orders share the same shape (header + lines),
 * so both models are produced from this one factory.
 */
module.exports = function createOrderModel({ table, linesTable, headerColumns, numberPrefix }) {
  const cols = headerColumns.join(',');
  const marks = headerColumns.map(() => '?').join(',');

  return {
    async create(data, c = pool) {
      const [r] = await c.query(`INSERT INTO ${table} (${cols}) VALUES (${marks})`, headerColumns.map(k => data[k] ?? null));
      return r.insertId;
    },
    async addLine(orderId, l, c = pool) {
      await c.query(
        `INSERT INTO ${linesTable} (order_id,product_id,color,qty,unit_price,tax_pct,line_base,line_tax) VALUES (?,?,?,?,?,?,?,?)`,
        [orderId, l.productId, l.color || null, l.qty, l.unit, l.tax, l.base, l.taxAmt]);
    },
    async setNumber(id, c = pool) {
      await c.query(`UPDATE ${table} SET number = ? WHERE id = ?`, [`${numberPrefix}${String(id).padStart(5, '0')}`, id]);
    },
    async setStatus(id, status, c = pool) {
      await c.query(`UPDATE ${table} SET status = ? WHERE id = ?`, [status, id]);
    },
    async findAll(c = pool) {
      const [rows] = await c.query(`SELECT * FROM ${table} ORDER BY id DESC`);
      return rows;
    },
    async findById(id, c = pool) {
      const [[row]] = await c.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);
      return row || null;
    },
    async lockById(id, c) {
      const [[row]] = await c.query(`SELECT * FROM ${table} WHERE id = ? FOR UPDATE`, [id]);
      return row || null;
    },
    async findLines(orderId, c = pool) {
      const [rows] = await c.query(`SELECT * FROM ${linesTable} WHERE order_id = ?`, [orderId]);
      return rows;
    },
    async findLinesWithProduct(orderId, c = pool) {
      const [rows] = await c.query(
        `SELECT l.*, p.product_name FROM ${linesTable} l JOIN products p ON p.id = l.product_id WHERE l.order_id = ?`, [orderId]);
      return rows;
    },
    /** Orders visible to a portal customer (drafts are hidden). */
    async listForContact(contactId) {
      const [rows] = await pool.query(`SELECT * FROM ${table} WHERE contact_id = ? AND status <> 'draft' ORDER BY id DESC`, [contactId]);
      return rows;
    },
    async findForContact(id, contactId) {
      const [[row]] = await pool.query(`SELECT * FROM ${table} WHERE id = ? AND contact_id = ?`, [id, contactId]);
      return row || null;
    }
  };
};
