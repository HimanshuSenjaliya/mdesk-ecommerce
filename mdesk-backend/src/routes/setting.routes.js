const router = require('express').Router();
const c = require('../controllers/setting.controller');
const { internalOnly } = require('../middlewares/auth.middleware');

router.use(internalOnly);
router.get('/automatic-invoicing', c.getAutomaticInvoicing);
router.put('/automatic-invoicing', c.setAutomaticInvoicing);

module.exports = router;
