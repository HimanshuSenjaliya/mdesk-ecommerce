const { tx } = require('../config/db');
const AppError = require('../utils/AppError');
const productModel = require('../models/product.model');
const paymentTermModel = require('../models/paymentTerm.model');
const websitePaymentModel = require('../models/websitePayment.model');
const saleOrderModel = require('../models/saleOrder.model');
const couponService = require('./coupon.service');
const pricingService = require('./pricing.service');
const saleOrderService = require('./saleOrder.service');
const invoiceService = require('./invoice.service');
const paymentService = require('./payment.service');
const settingService = require('./setting.service');
const { today } = require('../utils/helpers');

module.exports = {
  /** Prices a cart on the server (with optional website coupon). Totals from the browser are never trusted. */
  priceCart: ({ contactId, items, coupon }) => tx(async c => {
    const pct = coupon ? (await couponService.validate(c, coupon, contactId, 'website')).pct : 0;
    const r = await pricingService.priceLines(c, 'sale', items, pct);
    return { subtotal: r.subtotal, discount: r.discount, tax: r.taxTotal, total: r.total };
  }),

  /**
   * Call only AFTER the payment gateway confirms payment. One transaction: sale order -> stock -> coupon -> payment log,
   * plus invoice and payment when Automatic Invoicing is on. A repeated gatewayRef returns the same order (idempotent).
   */
  websiteCheckout: ({ contactId, items, couponCode, gatewayRef, method }) => tx(async c => {
    if (!gatewayRef) throw new AppError('Payment reference required');
    const existing = await websitePaymentModel.findByGatewayRef(gatewayRef, c);
    if (existing) return existing.so_id;

    for (const item of items || []) {
      const product = await productModel.findById(item.productId, c);
      if (!product || !product.published) throw new AppError('Product not available');
    }
    const term = await paymentTermModel.findByName('Immediate Payment', c);
    const soId = await saleOrderService.createTx(c, { contactId, termId: term.id, items, couponCode, channel: 'website', source: 'website' });
    await saleOrderService.confirmTx(c, soId);

    const order = await saleOrderModel.findById(soId, c);
    await websitePaymentModel.create({ soId, contactId, amount: order.total, method: method || 'online', gatewayRef, paymentDate: today() }, c);
    if (await settingService.isAutomaticInvoicing(c)) {
      const invoiceId = await invoiceService.createTx(c, 'customer', soId);
      await paymentService.registerTx(c, { invoiceId, amount: order.total, method: method || 'online', gatewayRef });
    }
    return soId;
  })
};
