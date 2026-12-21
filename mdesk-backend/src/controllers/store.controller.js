const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/product.service');
const checkoutService = require('../services/checkout.service');

module.exports = {
  listProducts: asyncHandler(async (req, res) => res.json(await productService.listPublished(req.query))),
  getProduct: asyncHandler(async (req, res) => res.json(await productService.getPublished(req.params.id))),

  priceCart: asyncHandler(async (req, res) =>
    res.json(await checkoutService.priceCart({ contactId: req.user.contactId, items: req.body.items, coupon: req.body.coupon }))),

  // DEMO payment: gatewayRef is a fake reference. With a real gateway, verify its signature before calling the service.
  checkout: asyncHandler(async (req, res) => {
    const { items, coupon, gatewayRef } = req.body;
    const saleOrderId = await checkoutService.websiteCheckout({
      contactId: req.user.contactId, items, couponCode: coupon, gatewayRef, method: 'online' });
    res.status(201).json({ saleOrderId });
  })
};
