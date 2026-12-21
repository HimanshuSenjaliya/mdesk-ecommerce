const { tx } = require('../config/db');
const AppError = require('../utils/AppError');
const saleOrderModel = require('../models/saleOrder.model');
const invoiceModel = require('../models/invoice.model');
const couponService = require('./coupon.service');
const pricingService = require('./pricing.service');
const stockService = require('./stock.service');
const { today } = require('../utils/helpers');

async function createTx(c, { contactId, termId, items, couponCode, channel, source }) {
  const coupon = couponCode ? await couponService.validate(c, couponCode, contactId, channel) : null;
  const priced = await pricingService.priceLines(c, 'sale', items, coupon ? coupon.pct : 0);
  const id = await saleOrderModel.create({
    contact_id: contactId, payment_term_id: termId, coupon_id: coupon?.id, order_date: today(), source,
    subtotal: priced.subtotal, discount_total: priced.discount, tax_total: priced.taxTotal, total: priced.total
  }, c);
  for (const line of priced.lines) await saleOrderModel.addLine(id, line, c);
  await saleOrderModel.setNumber(id, c);
  return id;
}

/** Confirming deducts stock and consumes the coupon. */
async function confirmTx(c, id) {
  const order = await saleOrderModel.lockById(id, c);
  if (!order) throw new AppError('Order not found', 404);
  if (order.status !== 'draft') throw new AppError('Only draft orders can be confirmed');
  for (const l of await saleOrderModel.findLines(id, c)) await stockService.moveStock(c, l.product_id, -l.qty, 'SO', id);
  if (order.coupon_id) await couponService.markUsed(c, order.coupon_id);
  await saleOrderModel.setStatus(id, 'confirmed', c);
}

/** Cancelling a confirmed order puts the stock back. An invoiced order must have its invoice cancelled first. */
async function cancelTx(c, id) {
  const order = await saleOrderModel.lockById(id, c);
  if (!order) throw new AppError('Order not found', 404);
  if (await invoiceModel.findByOrder('customer', id, c)) throw new AppError('Cancel the invoice/bill first');
  if (order.status === 'confirmed')
    for (const l of await saleOrderModel.findLines(id, c)) await stockService.moveStock(c, l.product_id, l.qty, 'SO-CANCEL', id);
  await saleOrderModel.setStatus(id, 'cancelled', c);
}

module.exports = {
  createTx, confirmTx,
  list: () => saleOrderModel.findAll(),
  create: data => tx(c => createTx(c, { ...data, channel: 'sales', source: 'backend' })),
  confirm: id => tx(c => confirmTx(c, id)),
  cancel: id => tx(c => cancelTx(c, id)),

  // customer portal
  listForContact: contactId => saleOrderModel.listForContact(contactId),
  async getForContact(id, contactId) {
    const order = await saleOrderModel.findForContact(id, contactId);
    if (!order) throw new AppError('Not found', 404);
    return { ...order, lines: await saleOrderModel.findLinesWithProduct(id) };
  }
};
