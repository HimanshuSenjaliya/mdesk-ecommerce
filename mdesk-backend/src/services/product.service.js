const crud = require('./crud.service');
const AppError = require('../utils/AppError');
const productModel = require('../models/product.model');
const { tx } = require('../config/db');

function validateProduct(data) {
  const sales = Number(data.sales_price);
  const purchase = Number(data.purchase_price);
  if (data.sales_price == null || data.sales_price === '' || data.purchase_price == null || data.purchase_price === '' || !Number.isFinite(sales) || !Number.isFinite(purchase)) {
    throw new AppError('Enter both purchase price and sales price');
  }
  if (sales <= purchase) throw new AppError('Sales price must be greater than purchase price');
  const colors = data.colors ?? [];
  if (!Array.isArray(colors) || colors.some(color => typeof color !== 'string' || !/^[a-z][a-z -]*$/i.test(color.trim()))) {
    throw new AppError('Colours must be names using letters, spaces or hyphens');
  }
}

module.exports = {
  ...crud(productModel, 'Product'),

  async create(data) {
    validateProduct(data);
    return { id: await productModel.create(data) };
  },
  async update(id, data) {
    validateProduct(data);
    await productModel.update(id, data);
    return { ok: true };
  },

  // Remove dependent detail and stock rows before deleting the product. Keep
  // the parent orders and invoice snapshots intact.
  async remove(id) {
    await tx(async c => {
      if (!await productModel.findById(id, c)) throw new AppError('Product not found', 404);
      await c.query('DELETE FROM sale_order_lines WHERE product_id = ?', [id]);
      await c.query('DELETE FROM purchase_order_lines WHERE product_id = ?', [id]);
      await c.query('DELETE FROM stock_moves WHERE product_id = ?', [id]);
      await productModel.remove(id, c);
    });
    return { ok: true };
  },

  setPublished: async (id, published) => { await productModel.setPublished(id, published); return { ok: true }; },

  // storefront (customers only ever see published products)
  listPublished: filters => productModel.listPublished(filters),
  async getPublished(id) {
    const product = await productModel.findPublishedById(id);
    if (!product) throw new AppError('Not found', 404);
    return product;
  }
};
