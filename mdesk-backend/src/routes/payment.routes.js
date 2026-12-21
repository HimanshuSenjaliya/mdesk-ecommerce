const router = require('express').Router();
const { internalOnly } = require('../middlewares/auth.middleware');

router.post('/', internalOnly, require('../controllers/payment.controller').register);

module.exports = router;
