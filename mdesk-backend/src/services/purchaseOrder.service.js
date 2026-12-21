const { tx } = require('../config/db');
const AppError = require('../utils/AppError');
const purchaseOrderModel = require('../models/purchaseOrder.model');
const invoiceModel = require('../models/invoice.model');
const pricingService = require('./pricing.service');
const stockService = require('./stock.service');
const { today } = require('../utils/helpers');

async function createTx(c, { contactId, items }) {
  const priced = await pricingService.priceLines(c, 'purchase', items);
  const id = await purchaseOrderModel.create(
    { contact_id: contactId, order_date: today(), subtotal: priced.subtotal, tax_total: priced.taxTotal, total: priced.total }, c);
  for (const line of priced.lines) await purchaseOrderModel.addLine(id, line, c);
  await purchaseOrderModel.setNumber(id, c);
  return id;
}

/** Confirming a purchase order adds the quantities to stock. */
async function confirmTx(c, id) {
  const order = await purchaseOrderModel.lockById(id, c);
  if (!order) throw new AppError('Order not found', 404);
  if (order.status !== 'draft') throw new AppError('Only draft orders can be confirmed');
  for (const l of await purchaseOrderModel.findLines(id, c)) await stockService.moveStock(c, l.product_id, l.qty, 'PO', id);
  await purchaseOrderModel.setStatus(id, 'confirmed', c);
}

async function cancelTx(c, id) {
  const order = await purchaseOrderModel.lockById(id, c);
  if (!order) throw new AppError('Order not found', 404);
  if (await invoiceModel.findByOrder('vendor', id, c)) throw new AppError('Cancel the invoice/bill first');
  if (order.status === 'confirmed')
    for (const l of await purchaseOrderModel.findLines(id, c)) await stockService.moveStock(c, l.product_id, -l.qty, 'PO-CANCEL', id);
  await purchaseOrderModel.setStatus(id, 'cancelled', c);
}

module.exports = {
  list: () => purchaseOrderModel.findAll(),
  create: data => tx(c => createTx(c, data)),
  confirm: id => tx(c => confirmTx(c, id)),
  cancel: id => tx(c => cancelTx(c, id))
};
