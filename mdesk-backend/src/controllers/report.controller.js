const asyncHandler = require('../utils/asyncHandler');
const reportService = require('../services/report.service');

const handler = fn => asyncHandler(async (req, res) => res.json(await fn(req.query.from, req.query.to)));

module.exports = {
  salesByProduct: handler(reportService.salesByProduct),
  purchaseByProduct: handler(reportService.purchaseByProduct),
  salesByCustomer: handler(reportService.salesByCustomer),
  purchaseByVendor: handler(reportService.purchaseByVendor)
};
