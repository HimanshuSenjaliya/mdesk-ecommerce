const router = require('express').Router();
const c = require('../controllers/upload.controller');
const { internalOnly } = require('../middlewares/auth.middleware');
const uploadImage = require('../middlewares/upload.middleware');

// Admin only. The login check runs first, so strangers cannot push large files at the server.
router.post('/product-image', internalOnly, uploadImage, c.productImage);

module.exports = router;