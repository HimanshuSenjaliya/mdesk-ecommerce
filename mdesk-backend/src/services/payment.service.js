const { tx } = require('../config/db');
const AppError = require('../utils/AppError');
const invoiceModel = require('../models/invoice.model');
const paymentModel = require('../models/payment.model');
const paymentTermModel = require('../models/paymentTerm.model');
const websitePaymentModel = require('../models/websitePayment.model');
const { r2, today, addDays } = require('../utils/helpers');

/**
 * Registers a payment against an invoice or vendor bill and updates its status (partial / paid).
 * If the customer pays inside the early-payment window, the early discount is waived from the balance.
 */
async function registerTx(c, { invoiceId, amount, method, gatewayRef = null, date }) {
  amount = r2(amount);
  if (!(amount > 0)) throw new AppError('Invalid amount');
  const paymentDate = date || today();
  const invoice = await invoiceModel.lockById(invoiceId, c);
  if (!invoice) throw new AppError('Invoice not found', 404);

  let waived = 0;
  if (invoice.type === 'customer' && invoice.early_discount_amount > 0 && invoice.payment_term_id) {
    const term = await paymentTermModel.findById(invoice.payment_term_id, c);
    if (paymentDate <= addDays(invoice.invoice_date, term.discount_days)) waived = invoice.early_discount_amount;
  }

  const balance = r2(invoice.total - waived - invoice.amount_paid);
  if (amount > balance + 0.001) throw new AppError(`Amount exceeds balance (${balance})`);

  const paid = r2(invoice.amount_paid + amount);
  await paymentModel.create({
    invoiceId, contactId: invoice.contact_id, type: invoice.type === 'customer' ? 'inbound' : 'outbound',
    amount, method: method || 'manual', paymentDate, gatewayRef
  }, c);
  await invoiceModel.updatePayment(invoiceId, paid, paid >= r2(invoice.total - waived) ? 'paid' : 'partial', c);
}

/** Links website payments that were received before the invoice was created. */
async function attachWebsitePayments(c, soId, invoiceId) {
  for (const w of await websitePaymentModel.findUnattached(soId, c))
    await registerTx(c, { invoiceId, amount: w.amount, method: w.method, gatewayRef: w.gateway_ref, date: w.payment_date });
}

module.exports = { registerTx, attachWebsitePayments, register: data => tx(c => registerTx(c, data)) };
