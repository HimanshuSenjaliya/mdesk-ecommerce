// key = backend report URL; columns = [field, heading]
export const REPORTS = {
  'sales-by-product': { title: 'Sales by product', subject: 'products', volumeKey: 'quantity', volumeLabel: 'Units sold', moneyKey: 'amount', moneyLabel: 'Received', rankKey: 'amount', columns: [['product_name', 'Product'], ['quantity', 'Sold qty'], ['amount', 'Total received']] },
  'purchase-by-product': { title: 'Purchase by product', subject: 'products', volumeKey: 'quantity', volumeLabel: 'Units purchased', moneyKey: 'amount', moneyLabel: 'Paid', rankKey: 'amount', columns: [['product_name', 'Product'], ['quantity', 'Purchased qty'], ['amount', 'Total paid']] },
  'sales-by-customer': { title: 'Sales by customer', subject: 'customers', volumeKey: 'total_orders', volumeLabel: 'Orders', moneyKey: 'paid_amount', moneyLabel: 'Received', rankKey: 'paid_amount', columns: [['name', 'Customer'], ['total_orders', 'Orders'], ['paid_amount', 'Paid'], ['unpaid_amount', 'Unpaid']] },
  'purchase-by-vendor': { title: 'Purchase by vendor', subject: 'vendors', volumeKey: 'total_orders', volumeLabel: 'Orders', moneyKey: 'paid_amount', moneyLabel: 'Paid', rankKey: 'paid_amount', columns: [['name', 'Vendor'], ['total_orders', 'Orders'], ['paid_amount', 'Paid'], ['unpaid_amount', 'Unpaid']] }
};
export const MONEY_FIELDS = ['amount', 'paid_amount', 'unpaid_amount'];
