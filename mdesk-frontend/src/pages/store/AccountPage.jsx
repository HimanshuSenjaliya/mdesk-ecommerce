import { useState } from "react";
import { useLocation } from "react-router-dom";
import { portalApi } from "../../api/store.api";
import Alert from "../../components/common/Alert";
import { useFetch } from "../../hooks/useFetch";
import { money } from "../../utils/format";

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function AccountPage() {
  const { state } = useLocation();
  const [downloadError, setDownloadError] = useState("");
  const orders = useFetch(portalApi.orders);
  const invoices = useFetch(portalApi.invoices);
  return (
    <div className="account-page">
      {state?.paid && (
        <Alert type="success">Payment received. Your order is confirmed.</Alert>
      )}
      <Alert>{downloadError}</Alert>
      <header className="account-heading">
        <span className="eyebrow">YOUR MDESK ACCOUNT</span>
        <h1>Orders & invoices</h1>
        <p>Track your purchases and keep your receipts in one place.</p>
      </header>

      <section className="account-section">
        <div className="account-section-heading">
          <div>
            <span className="eyebrow">PURCHASE HISTORY</span>
            <h2>Recent orders</h2>
          </div>
          <span className="section-count">
            {(orders.data || []).length} orders
          </span>
        </div>
        <Alert>{orders.error}</Alert>
        {!orders.data?.length && !orders.error ? (
          <div className="account-empty">
            No orders yet. Your purchases will appear here.
          </div>
        ) : (
          <div className="order-cards">
            {(orders.data || []).map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card-top">
                  <div>
                    <span className="card-label">ORDER</span>
                    <h3>{order.number}</h3>
                  </div>
                  <span className={`status-badge status-${order.status}`}>
                    {order.status}
                  </span>
                </div>
                <div className="order-card-bottom">
                  <div>
                    <span className="card-label">ORDERED ON</span>
                    <b>{dateLabel(order.order_date)}</b>
                  </div>
                  <div>
                    <span className="card-label">TOTAL</span>
                    <b>{money(order.total)}</b>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="account-section invoice-section">
        <div className="account-section-heading">
          <div>
            <span className="eyebrow">PAYMENTS & RECEIPTS</span>
            <h2>Your invoices</h2>
          </div>
          <span className="section-count">
            {(invoices.data || []).length} invoices
          </span>
        </div>
        <Alert>{invoices.error}</Alert>
        {!invoices.data?.length && !invoices.error ? (
          <div className="account-empty">
            No invoices yet. They’ll appear here when an order is invoiced.
          </div>
        ) : (
          <div className="invoice-list">
            {(invoices.data || []).map((invoice) => (
              <article className="invoice-card" key={invoice.id}>
                <div className="invoice-card-header">
                  <div className="invoice-identity">
                    <span className="invoice-icon" aria-hidden="true">
                      ▤
                    </span>
                    <div>
                      <span className="card-label">INVOICE</span>
                      <h3>{invoice.number}</h3>
                      <span className="invoice-date">
                        Issued {dateLabel(invoice.invoice_date)}
                      </span>
                    </div>
                  </div>
                  <span className={`status-badge status-${invoice.status}`}>
                    {invoice.status}
                  </span>
                </div>
                <div className="invoice-card-meta">
                  <div>
                    <span className="card-label">TOTAL</span>
                    <b>{money(invoice.total)}</b>
                  </div>
                  <div>
                    <span className="card-label">PAID</span>
                    <b className="paid-amount">{money(invoice.amount_paid)}</b>
                  </div>
                  <button
                    className="download-invoice"
                    onClick={() =>
                      portalApi
                        .downloadInvoicePdf(invoice.id)
                        .catch((err) => setDownloadError(err.message))
                    }
                  >
                    <span aria-hidden="true">↓</span> Download PDF
                  </button>
                </div>
                <details className="invoice-details">
                  <summary>
                    View purchased items{" "}
                    <span>
                      {(invoice.lines || []).length}{" "}
                      {(invoice.lines || []).length === 1 ? "item" : "items"}
                    </span>
                  </summary>
                  {(invoice.lines || []).length ? (
                    <div className="invoice-lines">
                      <div className="invoice-lines-head">
                        <span>Item</span>
                        <span>Qty</span>
                        <span>Unit price</span>
                        <span>Line total</span>
                      </div>
                      {invoice.lines.map((line, index) => (
                        <div
                          className="invoice-line"
                          key={line.id || `${line.product_id}-${index}`}
                        >
                          <span className="invoice-product-name">
                            {line.product_name || `Product #${line.product_id}`}
                            {line.color && <small>Colour: {line.color}</small>}
                          </span>
                          <span>{line.qty}</span>
                          <span>{money(line.unit_price)}</span>
                          <b>
                            {money(
                              Number(line.line_base || 0) +
                                Number(line.line_tax || 0),
                            )}
                          </b>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="no-invoice-lines">
                      Item details are not available for this invoice.
                    </p>
                  )}
                  <div className="invoice-detail-total">
                    <span>Invoice total</span>
                    <b>{money(invoice.total)}</b>
                  </div>
                </details>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
