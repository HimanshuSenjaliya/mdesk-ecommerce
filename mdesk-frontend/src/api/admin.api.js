import { downloadFile, request, upload } from './client';
import { createResource } from './resource';

export const productsApi = {
  ...createResource('/products'),
  setPublished: (id, published) => request(`/products/${id}/publish`, 'POST', { published })
};
export const contactsApi = createResource('/contacts');
export const paymentTermsApi = createResource('/payment-terms');
export const offersApi = createResource('/discount-offers');
export const couponsApi = createResource('/coupons');

const orderApi = path => ({
  list: () => request(path),
  create: body => request(path, 'POST', body),
  action: (id, name) => request(`${path}/${id}/${name}`, 'POST', {})
});
export const saleOrdersApi = orderApi('/sale-orders');
export const purchaseOrdersApi = orderApi('/purchase-orders');

export const invoicesApi = {
  list: () => request('/invoices'),
  pdfUrl: id => `/portal/invoices/${id}/pdf`,
  downloadPdf: id => downloadFile(`/portal/invoices/${id}/pdf`, `invoice-${id}.pdf`)
};
export const paymentsApi = {
  register: body => request('/payments', 'POST', body)
};
export const settingsApi = {
  getAutomaticInvoicing: () => request('/settings/automatic-invoicing'),
  setAutomaticInvoicing: value => request('/settings/automatic-invoicing', 'PUT', { value })
};
export const reportsApi = {
  get: (kind, from, to) => request(`/reports/${kind}?from=${from}&to=${to}`)
};

// Uploads one image to S3 through the backend. Resolves to { url, key }.
export const uploadsApi = {
  productImage: file => {
    const form = new FormData();
    form.append('image', file);
    return upload('/uploads/product-image', form);
  }
};
