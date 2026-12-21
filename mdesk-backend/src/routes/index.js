const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/store', require('./store.routes'));
router.use('/portal', require('./portal.routes'));

// backend (internal users)
router.use('/products', require('./product.routes'));
router.use('/contacts', require('./contact.routes'));
router.use('/payment-terms', require('./paymentTerm.routes'));
router.use('/discount-offers', require('./discountOffer.routes'));
router.use('/coupons', require('./coupon.routes'));
router.use('/sale-orders', require('./saleOrder.routes'));
router.use('/purchase-orders', require('./purchaseOrder.routes'));
router.use('/invoices', require('./invoice.routes'));
router.use('/payments', require('./payment.routes'));
router.use('/settings', require('./setting.routes'));
router.use('/reports', require('./report.routes'));
router.use('/uploads', require('./upload.routes'));

module.exports = router;
