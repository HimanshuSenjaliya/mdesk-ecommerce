const AppError = require('../utils/AppError');
const productModel = require('../models/product.model');
const stockMoveModel = require('../models/stockMove.model');

/** Changes a product's stock by `delta` (inside a transaction) and writes a ledger entry. Never lets stock go negative. */
async function moveStock(c, productId, delta, refType, refId) {
  const product = await productModel.lockById(productId, c);
  if (product.current_stock + delta < 0) throw new AppError(`Insufficient stock for ${product.product_name}`);
  await productModel.adjustStock(productId, delta, c);
  await stockMoveModel.create({ productId, qtyChange: delta, refType, refId }, c);
}

module.exports = { moveStock };
