import { useState } from "react";
import {
  contactsApi,
  paymentTermsApi,
  productsApi,
  purchaseOrdersApi,
  saleOrdersApi,
} from "../../api/admin.api";
import OrderForm from "../../components/admin/OrderForm";
import Alert from "../../components/common/Alert";
import DataTable from "../../components/common/DataTable";
import { useFetch } from "../../hooks/useFetch";
import { money } from "../../utils/format";

const CONFIG = {
  sale: {
    title: "Sale orders",
    api: saleOrdersApi,
    party: "Customer",
    contactTypes: ["customer", "both"],
    action: "create-invoice",
    actionLabel: "Create invoice",
    entity: "sale order",
  },
  purchase: {
    title: "Purchase orders",
    api: purchaseOrdersApi,
    party: "Vendor",
    contactTypes: ["vendor", "both"],
    action: "create-bill",
    actionLabel: "Create bill",
    entity: "purchase order",
  },
};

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

export default function OrdersPage({ kind }) {
  const cfg = CONFIG[kind];
  const sale = kind === "sale";
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const orders = useFetch(cfg.api.list, [kind]);
  const contacts = useFetch(contactsApi.list, []);
  const products = useFetch(productsApi.list, []);
  const terms = useFetch(
    () => (sale ? paymentTermsApi.list() : Promise.resolve([])),
    [kind],
  );
  const list = orders.data || [];

  const partyContacts = (contacts.data || []).filter((contact) =>
    cfg.contactTypes.includes(contact.type),
  );
  const nameOf = (id) =>
    (contacts.data || []).find((contact) => contact.id === id)?.name ||
    `Contact #${id}`;
  const run = async (promise) => {
    setError("");
    try {
      await promise;
      orders.reload();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };
  const create = async (payload) => {
    if (await run(cfg.api.create(payload))) setCreating(false);
  };

  const columns = [
    {
      key: "number",
      label: "Order",
      render: (row) => <span className="order-number">{row.number}</span>,
    },
    {
      key: "contact_id",
      label: cfg.party,
      render: (row) => (
        <div className="order-party-cell">
          <span className="order-party-avatar">
            {nameOf(row.contact_id).trim().charAt(0).toUpperCase()}
          </span>
          <b>{nameOf(row.contact_id)}</b>
        </div>
      ),
    },
    {
      key: "order_date",
      label: "Order date",
      render: (row) => dateLabel(row.order_date),
    },
    ...(sale
      ? [
          {
            key: "source",
            label: "Channel",
            render: (row) => (
              <span className={`order-source order-source-${row.source}`}>
                {row.source === "website" ? "Website" : "Admin"}
              </span>
            ),
          },
        ]
      : []),
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span className={`order-status status-${row.status}`}>
          <i />
          {row.status}
        </span>
      ),
    },
    {
      key: "total",
      label: "Order total",
      render: (row) => <b className="order-total">{money(row.total)}</b>,
    },
  ];

  return (
    <>
      <div className="admin-page-header">
        <div>
          <span className="admin-kicker">ORDER MANAGEMENT</span>
          <h1>{cfg.title}</h1>
          <p>
            Review {sale ? "customer purchases" : "stock purchases"} and manage
            each order through its next step.
          </p>
        </div>
        <button
          className="admin-primary-button"
          onClick={() => {
            setError("");
            setCreating(true);
          }}
        >
          <span aria-hidden="true">+</span> New {cfg.entity}
        </button>
      </div>
      <div className="order-summary-cards">
        <article>
          <span className="order-summary-icon">▤</span>
          <div>
            <small>ALL ORDERS</small>
            <b>{list.length}</b>
          </div>
        </article>
        <article>
          <span className="order-summary-icon confirmed-icon">✓</span>
          <div>
            <small>CONFIRMED</small>
            <b>{list.filter((row) => row.status === "confirmed").length}</b>
          </div>
        </article>
        <article>
          <span className="order-summary-icon value-icon">₹</span>
          <div>
            <small>{sale ? "SALES VALUE" : "PURCHASE VALUE"}</small>
            <b>
              {money(
                list.reduce((sum, row) => sum + Number(row.total || 0), 0),
              )}
            </b>
          </div>
        </article>
      </div>
      <Alert>{error || orders.error}</Alert>
      {creating && (
        <OrderForm
          sale={sale}
          contacts={partyContacts}
          products={products.data || []}
          terms={terms.data || []}
          onSubmit={create}
          onCancel={() => setCreating(false)}
        />
      )}
      <DataTable
        className="orders-table-shell"
        columns={columns}
        rows={list}
        empty={`No ${sale ? "sale" : "purchase"} orders yet.`}
        actions={(row) => (
          <div className="order-row-actions">
            {row.status === "draft" && (
              <button
                className="ghost confirm-order-action"
                onClick={() => run(cfg.api.action(row.id, "confirm"))}
              >
                Confirm
              </button>
            )}
            {row.status === "confirmed" && (
              <button
                className="ghost invoice-order-action"
                onClick={() => run(cfg.api.action(row.id, cfg.action))}
              >
                {cfg.actionLabel}
              </button>
            )}
            {row.status !== "cancelled" && (
              <button
                className="ghost danger"
                onClick={() => run(cfg.api.action(row.id, "cancel"))}
              >
                Cancel
              </button>
            )}
          </div>
        )}
      />
    </>
  );
}
