import { useState } from "react";
import { contactsApi, invoicesApi, paymentsApi } from "../../api/admin.api";
import Alert from "../../components/common/Alert";
import DataTable from "../../components/common/DataTable";
import { useFetch } from "../../hooks/useFetch";
import { money } from "../../utils/format";

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function InvoicesPage() {
  const invoices = useFetch(invoicesApi.list, []);
  const contacts = useFetch(contactsApi.list, []);
  const [error, setError] = useState("");
  const rows = invoices.data || [];
  const nameOf = (id) =>
    (contacts.data || []).find((contact) => contact.id === id)?.name ||
    `Contact #${id}`;

  const registerPayment = async (invoice) => {
    const amount = window.prompt(
      `Amount to pay (balance ${money(invoice.total - invoice.amount_paid)})`,
    );
    if (!amount) return;
    try {
      await paymentsApi.register({
        invoiceId: invoice.id,
        amount: +amount,
        method: "manual",
      });
      setError("");
      invoices.reload();
    } catch (err) {
      setError(err.message);
    }
  };
  const download = async (id) => {
    try {
      await invoicesApi.downloadPdf(id);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    {
      key: "number",
      label: "Document",
      render: (row) => (
        <span className="invoice-number-cell">{row.number}</span>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (row) => (
        <span
          className={`invoice-kind ${row.type === "customer" ? "customer-invoice" : "vendor-bill"}`}
        >
          <i />
          {row.type === "customer" ? "Customer invoice" : "Vendor bill"}
        </span>
      ),
    },
    {
      key: "contact_id",
      label: "Contact",
      render: (row) => (
        <div className="invoice-contact-cell">
          <span className="invoice-contact-avatar">
            {nameOf(row.contact_id).trim().charAt(0).toUpperCase()}
          </span>
          <b>{nameOf(row.contact_id)}</b>
        </div>
      ),
    },
    {
      key: "due_date",
      label: "Due date",
      render: (row) => dateLabel(row.due_date),
    },
    {
      key: "total",
      label: "Total",
      render: (row) => <b className="invoice-money-cell">{money(row.total)}</b>,
    },
    {
      key: "amount_paid",
      label: "Paid",
      render: (row) => (
        <span className="invoice-paid-cell">{money(row.amount_paid)}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span className={`invoice-status-pill invoice-${row.status}`}>
          {row.status === "posted" ? "Unpaid" : row.status}
        </span>
      ),
    },
  ];
  const outstanding = rows.reduce(
    (sum, invoice) =>
      sum +
      (invoice.status === "paid"
        ? 0
        : Math.max(
            0,
            Number(invoice.total || 0) - Number(invoice.amount_paid || 0),
          )),
    0,
  );

  return (
    <>
      <div className="admin-page-header">
        <div>
          <span className="admin-kicker">BILLING & PAYMENTS</span>
          <h1>Invoices and bills</h1>
          <p>
            Track customer invoices, vendor bills, payments and downloadable
            PDFs.
          </p>
        </div>
      </div>
      <div className="order-summary-cards">
        <article>
          <span className="order-summary-icon">▤</span>
          <div>
            <small>ALL DOCUMENTS</small>
            <b>{rows.length}</b>
          </div>
        </article>
        <article>
          <span className="order-summary-icon confirmed-icon">✓</span>
          <div>
            <small>PAID</small>
            <b>{rows.filter((row) => row.status === "paid").length}</b>
          </div>
        </article>
        <article>
          <span className="order-summary-icon value-icon">₹</span>
          <div>
            <small>OUTSTANDING</small>
            <b>{money(outstanding)}</b>
          </div>
        </article>
      </div>
      <Alert>{error || invoices.error || contacts.error}</Alert>
      <DataTable
        className="invoices-table-shell"
        columns={columns}
        rows={rows}
        empty="No invoices yet. Create one from a confirmed order."
        actions={(invoice) => (
          <div className="invoice-row-actions">
            {invoice.status !== "paid" && (
              <button
                className="ghost register-payment-action"
                onClick={() => registerPayment(invoice)}
              >
                Register payment
              </button>
            )}
            <button
              className="ghost pdf-action"
              onClick={() => download(invoice.id)}
            >
              <span aria-hidden="true">↓</span> PDF
            </button>
          </div>
        )}
      />
    </>
  );
}
