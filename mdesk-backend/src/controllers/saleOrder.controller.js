const asyncHandler = require('../utils/asyncHandler');
const saleOrderService = require('../services/saleOrder.service');
const invoiceService = require('../services/invoice.service');

module.exports = {
  list: asyncHandler(async (req, res) => res.json(await saleOrderService.list())),
  create: asyncHandler(async (req, res) => res.status(201).json({ id: await saleOrderService.create(req.body) })),
  confirm: asyncHandler(async (req, res) => { await saleOrderService.confirm(+req.params.id); res.json({ ok: true }); }),
  cancel: asyncHandler(async (req, res) => { await saleOrderService.cancel(+req.params.id); res.json({ ok: true }); }),
  createInvoice: asyncHandler(async (req, res) =>
    res.status(201).json({ id: await invoiceService.createCustomerInvoice(+req.params.id, req.body) }))
};
