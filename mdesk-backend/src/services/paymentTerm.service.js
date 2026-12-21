const crud = require('./crud.service');
const AppError = require('../utils/AppError');
const paymentTermModel = require('../models/paymentTerm.model');
const { r2, addDays, formatDate } = require('../utils/helpers');

const base = crud(paymentTermModel, 'Payment term');

/** Early-payment fields are required only when the discount is switched on; otherwise they are cleared. */
function normalise(data) {
  const d = { ...data, due_days: data.due_days ?? 0, early_payment_discount: data.early_payment_discount ? 1 : 0 };
  if (d.early_payment_discount) {
    if (!d.discount_percentage || !d.discount_days || !d.early_pay_discount_computation)
      throw new AppError('Discount %, days and computation are required');
  } else {
    d.discount_percentage = d.discount_days = d.early_pay_discount_computation = null;
  }
  return d;
}

/** Early discount amount and the last date it is valid, or null if the term has none. */
function earlyDiscount(term, invoiceDate, subtotal, total) {
  if (!term?.early_payment_discount) return null;
  const basis = term.early_pay_discount_computation === 'base_amount' ? subtotal : total;
  return { amount: r2(basis * term.discount_percentage / 100), until: addDays(invoiceDate, term.discount_days) };
}

/** Human-readable text printed on invoice PDFs. */
function examplePreview(term, invoiceDate, subtotal, total) {
  let text = `Payment Terms: ${term.name}`;
  const e = earlyDiscount(term, invoiceDate, subtotal, total);
  if (e) text += `\nEarly payment discount: ${e.amount} if paid before ${formatDate(e.until)}`;
  return text;
}

module.exports = {
  ...base,
  create: data => base.create(normalise(data)),
  update: (id, data) => base.update(id, normalise(data)),
  earlyDiscount,
  examplePreview
};
