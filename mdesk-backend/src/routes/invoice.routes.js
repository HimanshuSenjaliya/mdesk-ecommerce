const router = require('express').Router();
const { internalOnly } = require('../middlewares/auth.middleware');

router.get('/', internalOnly, require('../controllers/invoice.controller').list);

module.exports = router;
