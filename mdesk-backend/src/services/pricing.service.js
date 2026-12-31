const AppError = require('../utils/AppError');
const productModel = require('../models/product.model');
const { r2 } = require('../utils/helpers');

/**
 * Prices order lines from product master data (never from client input).
 * kind: 'sale' | 'purchase'. A coupon % is applied on the base amount; tax is then charged on the discounted base.
 */
async function priceLines(c, kind, items, couponPct = 0) {
  if (!items?.length) throw new AppError('No items');
  const lines = [];
  for (const item of items) {
    const product = await productModel.findById(item.productId, c);
    if (!product) throw new AppError(`Product ${item.productId} not found`);
    const color = item.color == null || item.color === '' ? null : String(item.color).trim();
    if (color && !(product.colors || []).some(option => option.toLowerCase() === color.toLowerCase())) {
      throw new AppError(`Colour ${color} is not available for ${product.product_name}`);
    }
    const qty = parseInt(item.qty, 10);
    if (!(qty > 0)) throw new AppError('Invalid quantity');
    const unit = kind === 'sale' ? product.sales_price : product.purchase_price;
    const tax = kind === 'sale' ? product.sales_tax : product.purchase_tax;
    const base = r2(qty * unit);
    lines.push({ productId: product.id, color: color ? (product.colors || []).find(option => option.toLowerCase() === color.toLowerCase()) : null, qty, unit, tax, base, taxAmt: r2(base * (1 - couponPct / 100) * tax / 100) });
  }
  const subtotal = r2(lines.reduce((s, l) => s + l.base, 0));
  const discount = r2(subtotal * couponPct / 100);
  const taxTotal = r2(lines.reduce((s, l) => s + l.taxAmt, 0));
  return { lines, subtotal, discount, taxTotal, total: r2(subtotal - discount + taxTotal) };
}

module.exports = { priceLines };
