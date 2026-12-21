const { pool } = require('../config/db');

/** Log of payments received on the website (also provides idempotency on gateway retries). */
module.exports = {
  async create(p, c = pool) {
    await c.query(
      'INSERT INTO website_payments (so_id,contact_id,amount,method,gateway_ref,payment_date) VALUES (?,?,?,?,?,?)',
      [p.soId, p.contactId, p.amount, p.method, p.gatewayRef, p.paymentDate]);
  },
  async findByGatewayRef(ref, c = pool) {
    const [[row]] = await c.query('SELECT * FROM website_payments WHERE gateway_ref = ?', [ref]);
    return row || null;
  },
  /** Website payments for an order that are not yet linked to an invoice payment. */
  async findUnattached(soId, c = pool) {
    const [rows] = await c.query(
      `SELECT * FROM website_payments w WHERE so_id = ?
       AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.gateway_ref = w.gateway_ref)`, [soId]);
    return rows;
  }
};
