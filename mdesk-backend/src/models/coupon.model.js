const BaseModel = require('./base.model');
const { pool } = require('../config/db');

class CouponModel extends BaseModel {
  constructor() {
    super('coupons', ['offer_id', 'code', 'expiration_date', 'contact_id']);
  }

  /** Coupon joined with its offer, plus date checks computed by the database. Locks the coupon row. */
  async findByCodeWithOffer(code, c) {
    const [[row]] = await c.query(
      `SELECT cp.*, o.discount_percentage AS pct, o.available_on,
              (CURDATE() BETWEEN o.start_date AND o.end_date) AS offer_active,
              (CURDATE() <= cp.expiration_date) AS not_expired
       FROM coupons cp JOIN discount_offers o ON o.id = cp.offer_id
       WHERE cp.code = ? FOR UPDATE`, [code]);
    return row || null;
  }

  /** Conditional update, so a coupon can never be used twice. Returns affected rows (0 = already used). */
  async markUsed(id, c = pool) {
    const [r] = await c.query("UPDATE coupons SET status = 'used' WHERE id = ? AND status = 'unused'", [id]);
    return r.affectedRows;
  }
}
module.exports = new CouponModel();
