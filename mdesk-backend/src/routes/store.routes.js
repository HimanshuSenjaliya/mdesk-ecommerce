const router = require('express').Router();
const c = require('../controllers/store.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.get('/products', c.listProducts);
router.get('/products/:id', c.getProduct);
router.post('/cart/price', authenticate, c.priceCart);
router.post('/checkout', authenticate, c.checkout);

module.exports = router;
