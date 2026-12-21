const reportModel = require('../models/report.model');

const range = (from, to) => [from || '1900-01-01', to || '2999-12-31'];

module.exports = {
  salesByProduct: (from, to) => reportModel.byProduct('customer', ...range(from, to)),
  purchaseByProduct: (from, to) => reportModel.byProduct('vendor', ...range(from, to)),
  salesByCustomer: (from, to) => reportModel.byParty('customer', ...range(from, to)),
  purchaseByVendor: (from, to) => reportModel.byParty('vendor', ...range(from, to))
};
