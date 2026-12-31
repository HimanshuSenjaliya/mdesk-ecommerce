const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

module.exports = {
  // Return the session token so each browser tab can keep its own login.
  signup: asyncHandler(async (req, res) => {
    const { token, user } = await authService.signup(req.body);
    res.status(201).json({ token, user });
  }),
  login: asyncHandler(async (req, res) => {
    const { token, user } = await authService.login(req.body);
    res.json({ token, user });
  }),
  logout: (req, res) => res.json({ ok: true })
};
