const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

/** Requires a valid login cookie. Sets req.user = { id, role, contactId }. */
function authenticate(req, res, next) {
  try {
    req.user = jwt.verify(req.cookies.token, env.jwtSecret);
    next();
  } catch {
    next(new AppError('Login required', 401));
  }
}

function requireInternal(req, res, next) {
  if (req.user.role !== 'internal') return next(new AppError('Internal users only', 403));
  next();
}

/** Use as router.use(internalOnly) for backend-only route groups. */
const internalOnly = [authenticate, requireInternal];

module.exports = { authenticate, requireInternal, internalOnly };
