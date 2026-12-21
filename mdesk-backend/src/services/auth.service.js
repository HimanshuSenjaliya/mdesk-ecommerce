const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { tx } = require('../config/db');
const AppError = require('../utils/AppError');
const userModel = require('../models/user.model');
const contactModel = require('../models/contact.model');

// Screen choice -> stored role
const ROLE_BY_ACCOUNT_TYPE = { admin: 'internal', customer: 'portal' };

function issueToken(user) {
  return jwt.sign({ id: user.id, role: user.role, contactId: user.contactId }, env.jwtSecret, { expiresIn: '1d' });
}

module.exports = {
  /**
   * Creates a customer (default) or an admin account, plus its linked Contact, then logs the user in.
   * Admin accounts need the access code from ADMIN_SIGNUP_CODE, so strangers cannot make themselves admin.
   */
  async signup({ role = 'customer', adminCode, name, email, password, mobile, city, state, pincode }) {
    if (!name || !email || !password) throw new AppError('name, email, password required');
    if (!ROLE_BY_ACCOUNT_TYPE[role]) throw new AppError('Invalid account type');
    if (role === 'admin') {
      if (!env.adminSignupCode) throw new AppError('Admin signup is disabled. Set ADMIN_SIGNUP_CODE in the backend .env file.', 403);
      if (adminCode !== env.adminSignupCode) throw new AppError('Invalid admin access code', 403);
    }

    const storedRole = ROLE_BY_ACCOUNT_TYPE[role];
    let created;
    try {
      await tx(async c => {
        const contactId = await contactModel.create(
          { name, type: role === 'admin' ? 'both' : 'customer', email, mobile, city, state, pincode }, c);
        const id = await userModel.create({
          name, role: storedRole, email, password_hash: await bcrypt.hash(password, 10), mobile, city, state, pincode, contact_id: contactId
        }, c);
        created = { id, role: storedRole, contactId };
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') throw new AppError('An account with this email already exists', 409);
      throw err;
    }
    return { token: issueToken(created), user: { id: created.id, name, role: storedRole } };
  },

  /** `role` ('admin' | 'customer') is optional; when given, the account must be of that type. */
  async login({ email, password, role }) {
    const user = await userModel.findByEmail(email);
    if (!user || !(await bcrypt.compare(password || '', user.password_hash))) throw new AppError('Invalid credentials', 401);
    if (role === 'admin' && user.role !== 'internal') throw new AppError('This is not an admin account. Use Customer login.', 403);
    if (role === 'customer' && user.role !== 'portal') throw new AppError('This is an admin account. Use Admin login.', 403);
    return { token: issueToken({ id: user.id, role: user.role, contactId: user.contact_id }), user: { id: user.id, name: user.name, role: user.role } };
  }
};