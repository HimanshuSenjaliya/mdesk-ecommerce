const c = require('../controllers/product.controller');
const router = require('./crud.routes')(c);

router.post('/:id/publish', c.setPublished);

module.exports = router;
