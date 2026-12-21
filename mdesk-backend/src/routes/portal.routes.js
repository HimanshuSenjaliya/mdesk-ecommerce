const router = require('express').Router();
const c = require('../controllers/portal.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.use(authenticate);
router.get('/orders', c.orders);
router.get('/orders/:id', c.order);
router.get('/invoices', c.invoices);
router.get('/invoices/:id/pdf', c.invoicePdf);

module.exports = router;
