const { pool } = require('../config/db');

module.exports = {
  async create(d, c = pool) {
    const [r] = await c.query(
      `INSERT INTO invoices (type,contact_id,so_id,po_id,payment_term_id,invoice_date,due_date,subtotal,discount_total,tax_total,total,early_discount_amount)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [d.type, d.contactId, d.soId ?? null, d.poId ?? null, d.paymentTermId ?? null, d.invoiceDate, d.dueDate,
       d.subtotal, d.discountTotal, d.taxTotal, d.total, d.earlyDiscountAmount]);
    return r.insertId;
  },
  async addLine(invoiceId, l, c = pool) {
    await c.query(
      `INSERT INTO invoice_lines (invoice_id,product_id,product_name,color,qty,unit_price,tax_pct,line_base,line_tax) VALUES (?,?,?,?,?,?,?,?,?)`,
      [invoiceId, l.product_id, l.product_name, l.color || null, l.qty, l.unit_price, l.tax_pct, l.line_base, l.line_tax]);
  },
  async setNumber(id, type, c = pool) {
    const prefix = type === 'customer' ? 'INV' : 'BILL';
    await c.query('UPDATE invoices SET number = ? WHERE id = ?', [`${prefix}${String(id).padStart(5, '0')}`, id]);
  },
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM invoices ORDER BY id DESC');
    return rows;
  },
  async findById(id, c = pool) {
    const [[row]] = await c.query('SELECT * FROM invoices WHERE id = ?', [id]);
    return row || null;
  },
  async lockById(id, c) {
    const [[row]] = await c.query('SELECT * FROM invoices WHERE id = ? FOR UPDATE', [id]);
    return row || null;
  },
  /** The invoice (customer) or bill (vendor) created from an order, if any. */
  async findByOrder(kind, orderId, c = pool) {
    const col = kind === 'customer' ? 'so_id' : 'po_id';
    const [[row]] = await c.query(`SELECT * FROM invoices WHERE ${col} = ?`, [orderId]);
    return row || null;
  },
  async findLines(invoiceId) {
    const [rows] = await pool.query('SELECT * FROM invoice_lines WHERE invoice_id = ?', [invoiceId]);
    return rows;
  },
  async listCustomerInvoices(contactId) {
    const [rows] = await pool.query("SELECT * FROM invoices WHERE contact_id = ? AND type = 'customer' ORDER BY id DESC", [contactId]);
    return Promise.all(rows.map(async invoice => ({ ...invoice, lines: await this.findLines(invoice.id) })));
  },
  async findForContact(id, contactId) {
    const [[row]] = await pool.query('SELECT * FROM invoices WHERE id = ? AND contact_id = ?', [id, contactId]);
    return row || null;
  },
  async updatePayment(id, amountPaid, status, c = pool) {
    await c.query('UPDATE invoices SET amount_paid = ?, status = ? WHERE id = ?', [amountPaid, status, id]);
  }
};
