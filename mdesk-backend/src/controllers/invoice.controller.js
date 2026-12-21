const asyncHandler = require('../utils/asyncHandler');
const invoiceService = require('../services/invoice.service');

module.exports = { list: asyncHandler(async (req, res) => res.json(await invoiceService.list())) };
