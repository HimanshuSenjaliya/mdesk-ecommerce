import { downloadFile, request } from './client';

export const storeApi = {
  listProducts: filters => {
    const query = new URLSearchParams(Object.entries(filters || {}).filter(([, v]) => v)).toString();
    return request('/store/products?' + query);
  },
  getProduct: id => request(`/store/products/${id}`),
  priceCart: (items, coupon) => request('/store/cart/price', 'POST', { items, coupon: coupon || undefined }),
  checkout: (items, coupon, gatewayRef) => request('/store/checkout', 'POST', { items, coupon: coupon || undefined, gatewayRef })
};

export const portalApi = {
  orders: () => request('/portal/orders'),
  invoices: () => request('/portal/invoices'),
  invoicePdfUrl: id => `/api/portal/invoices/${id}/pdf`,
  downloadInvoicePdf: id => downloadFile(`/portal/invoices/${id}/pdf`, `invoice-${id}.pdf`)
};
