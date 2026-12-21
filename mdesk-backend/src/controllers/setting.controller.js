const asyncHandler = require('../utils/asyncHandler');
const settingService = require('../services/setting.service');

module.exports = {
  getAutomaticInvoicing: asyncHandler(async (req, res) => res.json({ value: await settingService.isAutomaticInvoicing() })),
  setAutomaticInvoicing: asyncHandler(async (req, res) => res.json(await settingService.setAutomaticInvoicing(req.body.value)))
};
