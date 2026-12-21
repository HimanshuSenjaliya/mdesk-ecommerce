const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

const setAuthCookie = (res, token) => res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });

module.exports = {
  // Signup also logs the user in, so the browser can go straight to the app.
  signup: asyncHandler(async (req, res) => {
    const { token, user } = await authService.signup(req.body);
    setAuthCookie(res, token).status(201).json(user);
  }),
  login: asyncHandler(async (req, res) => {
    const { token, user } = await authService.login(req.body);
    setAuthCookie(res, token).json(user);
  }),
  logout: (req, res) => res.clearCookie('token').json({ ok: true })
};