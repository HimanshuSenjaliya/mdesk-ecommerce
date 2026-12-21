const router = require('express').Router();
const c = require('../controllers/report.controller');
const { internalOnly } = require('../middlewares/auth.middleware');

router.use(internalOnly);
router.get('/sales-by-product', c.salesByProduct);
router.get('/purchase-by-product', c.purchaseByProduct);
router.get('/sales-by-customer', c.salesByCustomer);
router.get('/purchase-by-vendor', c.purchaseByVendor);

module.exports = router;
