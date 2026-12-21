// key = backend report URL; columns = [field, heading]
export const REPORTS = {
  'sales-by-product': { title: 'Sales by product', columns: [['product_name', 'Product'], ['quantity', 'Sold qty'], ['amount', 'Total received']] },
  'purchase-by-product': { title: 'Purchase by product', columns: [['product_name', 'Product'], ['quantity', 'Purchased qty'], ['amount', 'Total paid']] },
  'sales-by-customer': { title: 'Sales by customer', columns: [['name', 'Customer'], ['total_orders', 'Orders'], ['paid_amount', 'Paid'], ['unpaid_amount', 'Unpaid']] },
  'purchase-by-vendor': { title: 'Purchase by vendor', columns: [['name', 'Vendor'], ['total_orders', 'Orders'], ['paid_amount', 'Paid'], ['unpaid_amount', 'Unpaid']] }
};
export const MONEY_FIELDS = ['amount', 'paid_amount', 'unpaid_amount'];
