const { pool } = require('../config/db');

module.exports = {
  async create({ productId, qtyChange, refType, refId }, c = pool) {
    await c.query('INSERT INTO stock_moves (product_id,qty_change,ref_type,ref_id) VALUES (?,?,?,?)', [productId, qtyChange, refType, refId]);
  }
};
