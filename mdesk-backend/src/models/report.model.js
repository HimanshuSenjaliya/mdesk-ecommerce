const { pool } = require('../config/db');

module.exports = {
  /** Quantity and money per product. Received/paid = each line's share of what has been paid on its invoice. */
  async byProduct(invoiceType, from, to) {
    const [rows] = await pool.query(
      `SELECT p.product_name, SUM(l.qty) AS quantity,
              ROUND(SUM((l.line_base * (1 - i.discount_total / NULLIF(i.subtotal,0)) + l.line_tax) * i.amount_paid / NULLIF(i.total,0)), 2) AS amount
       FROM invoice_lines l
       JOIN invoices i ON i.id = l.invoice_id
       JOIN products p ON p.id = l.product_id
       WHERE i.type = ? AND i.invoice_date BETWEEN ? AND ?
       GROUP BY p.id, p.product_name`, [invoiceType, from, to]);
    return rows;
  },

  /** Orders, paid and unpaid per customer (kind = 'customer') or vendor (kind = 'vendor'). */
  async byParty(kind, from, to) {
    const orderTable = kind === 'customer' ? 'sale_orders' : 'purchase_orders';
    const link = kind === 'customer' ? 'so_id' : 'po_id';
    const [rows] = await pool.query(
      `SELECT c.name, COUNT(*) AS total_orders,
              COALESCE(SUM(o.paid),0) AS paid_amount, COALESCE(SUM(o.total - o.paid),0) AS unpaid_amount
       FROM (SELECT o.id, o.contact_id, o.total, o.order_date,
                    COALESCE((SELECT SUM(i.amount_paid) FROM invoices i WHERE i.${link} = o.id), 0) AS paid
             FROM ${orderTable} o WHERE o.status = 'confirmed') o
       JOIN contacts c ON c.id = o.contact_id
       WHERE o.order_date BETWEEN ? AND ?
       GROUP BY c.id, c.name`, [from, to]);
    return rows;
  }
};
