const createOrderModel = require('./orderModel.factory');

module.exports = createOrderModel({
  table: 'sale_orders',
  linesTable: 'sale_order_lines',
  numberPrefix: 'SO',
  headerColumns: ['contact_id', 'payment_term_id', 'coupon_id', 'order_date', 'source', 'subtotal', 'discount_total', 'tax_total', 'total']
});
