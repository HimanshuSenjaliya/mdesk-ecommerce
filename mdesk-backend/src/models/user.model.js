const { pool } = require('../config/db');

module.exports = {
  async create(u, c = pool) {
    const [r] = await c.query(
      `INSERT INTO users (name,role,email,password_hash,mobile,city,state,pincode,contact_id) VALUES (?,?,?,?,?,?,?,?,?)`,
      [u.name, u.role, u.email, u.password_hash, u.mobile ?? null, u.city ?? null, u.state ?? null, u.pincode ?? null, u.contact_id]);
    return r.insertId;
  },
  async findByEmail(email, c = pool) {
    const [[row]] = await c.query('SELECT * FROM users WHERE email = ?', [email]);
    return row || null;
  }
};
