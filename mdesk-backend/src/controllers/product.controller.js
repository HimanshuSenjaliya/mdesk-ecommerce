const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/product.service');

module.exports = {
  ...require('./crud.controller')(productService),
  setPublished: asyncHandler(async (req, res) => res.json(await productService.setPublished(req.params.id, req.body.published)))
};
