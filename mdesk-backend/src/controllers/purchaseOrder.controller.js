const asyncHandler = require('../utils/asyncHandler');
const purchaseOrderService = require('../services/purchaseOrder.service');
const invoiceService = require('../services/invoice.service');

module.exports = {
  list: asyncHandler(async (req, res) => res.json(await purchaseOrderService.list())),
  create: asyncHandler(async (req, res) => res.status(201).json({ id: await purchaseOrderService.create(req.body) })),
  confirm: asyncHandler(async (req, res) => { await purchaseOrderService.confirm(+req.params.id); res.json({ ok: true }); }),
  cancel: asyncHandler(async (req, res) => { await purchaseOrderService.cancel(+req.params.id); res.json({ ok: true }); }),
  createBill: asyncHandler(async (req, res) =>
    res.status(201).json({ id: await invoiceService.createVendorBill(+req.params.id, req.body) }))
};
