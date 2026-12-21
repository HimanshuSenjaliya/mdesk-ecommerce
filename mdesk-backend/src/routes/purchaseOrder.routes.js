const router = require('express').Router();
const c = require('../controllers/purchaseOrder.controller');
const { internalOnly } = require('../middlewares/auth.middleware');

router.use(internalOnly);
router.get('/', c.list);
router.post('/', c.create);
router.post('/:id/confirm', c.confirm);
router.post('/:id/cancel', c.cancel);
router.post('/:id/create-bill', c.createBill);

module.exports = router;
