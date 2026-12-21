const asyncHandler = require('../utils/asyncHandler');
const paymentService = require('../services/payment.service');

module.exports = {
  register: asyncHandler(async (req, res) => {
    await paymentService.register(req.body);
    res.status(201).json({ ok: true });
  })
};
