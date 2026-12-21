const { tx } = require('../config/db');
const AppError = require('../utils/AppError');
const invoiceModel = require('../models/invoice.model');
const saleOrderModel = require('../models/saleOrder.model');
const purchaseOrderModel = require('../models/purchaseOrder.model');
const paymentTermModel = require('../models/paymentTerm.model');
const contactModel = require('../models/contact.model');
const paymentTermService = require('./paymentTerm.service');
const paymentService = require('./payment.service');
const { today, addDays } = require('../utils/helpers');

/**
 * Creates a customer invoice (kind 'customer', from a sale order) or a vendor bill (kind 'vendor', from a purchase order).
 * The order lines are copied onto the invoice as a snapshot.
 */
async function createTx(c, kind, orderId, { invoiceDate, dueDate } = {}) {
  const sale = kind === 'customer';
  const orderModel = sale ? saleOrderModel : purchaseOrderModel;
  const order = await orderModel.lockById(orderId, c);
  if (!order) throw new AppError('Order not found', 404);
  if (order.status !== 'confirmed') throw new AppError('Confirm the order first');
  if (await invoiceModel.findByOrder(kind, orderId, c)) throw new AppError('Already invoiced');

  const term = sale ? await paymentTermModel.findById(order.payment_term_id, c) : null;
  const date = invoiceDate || today();
  const early = sale ? paymentTermService.earlyDiscount(term, date, order.subtotal - (order.discount_total || 0), order.total) : null;

  const id = await invoiceModel.create({
    type: kind, contactId: order.contact_id, soId: sale ? orderId : null, poId: sale ? null : orderId,
    paymentTermId: order.payment_term_id, invoiceDate: date, dueDate: dueDate || addDays(date, term?.due_days || 0),
    subtotal: order.subtotal, discountTotal: order.discount_total || 0, taxTotal: order.tax_total, total: order.total,
    earlyDiscountAmount: early?.amount || 0
  }, c);
  for (const l of await orderModel.findLinesWithProduct(orderId, c)) await invoiceModel.addLine(id, l, c);
  await invoiceModel.setNumber(id, kind, c);
  return id;
}

module.exports = {
  createTx,
  list: () => invoiceModel.findAll(),

  /** Invoice from a sale order; also attaches any website payment taken before the invoice existed. */
  createCustomerInvoice: (soId, options) => tx(async c => {
    const id = await createTx(c, 'customer', soId, options);
    await paymentService.attachWebsitePayments(c, soId, id);
    return id;
  }),
  createVendorBill: (poId, options) => tx(c => createTx(c, 'vendor', poId, options)),

  listForContact: contactId => invoiceModel.listCustomerInvoices(contactId),

  /** Everything the PDF needs. Internal users may open any invoice, customers only their own. */
  async getPdfData(id, user) {
    const invoice = user.role === 'internal' ? await invoiceModel.findById(id) : await invoiceModel.findForContact(id, user.contactId);
    if (!invoice) throw new AppError('Not found', 404);
    const term = invoice.payment_term_id ? await paymentTermModel.findById(invoice.payment_term_id) : null;
    const taxableBase = invoice.subtotal - invoice.discount_total;
    return {
      invoice,
      term,
      early: term ? paymentTermService.earlyDiscount(term, invoice.invoice_date, taxableBase, invoice.total) : null,
      contact: await contactModel.findById(invoice.contact_id),
      lines: await invoiceModel.findLines(id),
      preview: term ? paymentTermService.examplePreview(term, invoice.invoice_date, taxableBase, invoice.total) : null
    };
  },
};
