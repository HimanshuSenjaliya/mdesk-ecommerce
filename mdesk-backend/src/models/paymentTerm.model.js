const BaseModel = require('./base.model');
const { pool } = require('../config/db');

class PaymentTermModel extends BaseModel {
  constructor() {
    super('payment_terms', ['name', 'due_days', 'early_payment_discount', 'discount_percentage', 'discount_days', 'early_pay_discount_computation']);
  }
  async findByName(name, c = pool) {
    const [[row]] = await c.query('SELECT * FROM payment_terms WHERE name = ?', [name]);
    return row || null;
  }
}
module.exports = new PaymentTermModel();
