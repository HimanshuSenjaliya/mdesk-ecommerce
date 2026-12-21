const router = require('express').Router();
const c = require('../controllers/saleOrder.controller');
const { internalOnly } = require('../middlewares/auth.middleware');

router.use(internalOnly);
router.get('/', c.list);
router.post('/', c.create);
router.post('/:id/confirm', c.confirm);
router.post('/:id/cancel', c.cancel);
router.post('/:id/create-invoice', c.createInvoice);

module.exports = router;
