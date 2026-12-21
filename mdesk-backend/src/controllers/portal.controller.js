const asyncHandler = require('../utils/asyncHandler');
const saleOrderService = require('../services/saleOrder.service');
const invoiceService = require('../services/invoice.service');
const { streamInvoicePdf } = require('../services/invoicePdf.service');

module.exports = {
  orders: asyncHandler(async (req, res) => res.json(await saleOrderService.listForContact(req.user.contactId))),
  order: asyncHandler(async (req, res) => res.json(await saleOrderService.getForContact(req.params.id, req.user.contactId))),
  invoices: asyncHandler(async (req, res) => res.json(await invoiceService.listForContact(req.user.contactId))),
  invoicePdf: asyncHandler(async (req, res) => streamInvoicePdf(await invoiceService.getPdfData(req.params.id, req.user), res))
};
