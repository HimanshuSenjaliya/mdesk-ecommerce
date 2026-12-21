const crud = require('./crud.service');
const AppError = require('../utils/AppError');
const productModel = require('../models/product.model');

module.exports = {
  ...crud(productModel, 'Product'),

  setPublished: async (id, published) => { await productModel.setPublished(id, published); return { ok: true }; },

  // storefront (customers only ever see published products)
  listPublished: filters => productModel.listPublished(filters),
  async getPublished(id) {
    const product = await productModel.findPublishedById(id);
    if (!product) throw new AppError('Not found', 404);
    return product;
  }
};
