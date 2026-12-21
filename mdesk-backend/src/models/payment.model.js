const { pool } = require('../config/db');

module.exports = {
  async create(p, c = pool) {
    await c.query(
      'INSERT INTO payments (invoice_id,contact_id,type,amount,method,payment_date,gateway_ref) VALUES (?,?,?,?,?,?,?)',
      [p.invoiceId, p.contactId, p.type, p.amount, p.method, p.paymentDate, p.gatewayRef ?? null]);
  }
};
