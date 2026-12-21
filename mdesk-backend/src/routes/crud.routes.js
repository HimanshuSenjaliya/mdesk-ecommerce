const { Router } = require('express');
const { internalOnly } = require('../middlewares/auth.middleware');

/** Standard backend-only CRUD routes for a controller built with crud.controller.js. */
module.exports = controller => {
  const router = Router();
  router.use(internalOnly);
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.get('/:id', controller.get);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);
  return router;
};
