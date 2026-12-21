const createOrderModel = require('./orderModel.factory');

module.exports = createOrderModel({
  table: 'purchase_orders',
  linesTable: 'purchase_order_lines',
  numberPrefix: 'PO',
  headerColumns: ['contact_id', 'order_date', 'subtotal', 'tax_total', 'total']
});
