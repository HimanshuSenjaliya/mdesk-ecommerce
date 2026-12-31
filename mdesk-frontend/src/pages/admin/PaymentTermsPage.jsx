import { paymentTermsApi } from "../../api/admin.api";
import CrudPage from "../../components/admin/CrudPage";

const early = (form) => form.early_payment_discount; // these fields only show when early discount is on
const FIELDS = [
  { key: "name", label: "Name" },
  { key: "due_days", label: "Due in days", type: "num", def: 0 },
  {
    key: "early_payment_discount",
    label: "Early payment discount",
    type: "check",
  },
  {
    key: "discount_percentage",
    label: "Discount %",
    type: "num",
    showIf: early,
  },
  { key: "discount_days", label: "Discount days", type: "num", showIf: early },
  {
    key: "early_pay_discount_computation",
    label: "Computed on",
    type: "select",
    options: ["base_amount", "total_amount"],
    showIf: early,
  },
];
const COLUMNS = [
  {
    key: "name",
    label: "Payment term",
    render: (row) => (
      <div className="term-name-cell">
        <span className="term-icon">◷</span>
        <b>{row.name}</b>
      </div>
    ),
  },
  {
    key: "due_days",
    label: "Payment due",
    render: (row) => (
      <span className="due-days-cell">
        {row.due_days === 0 ? "Immediately" : `Within ${row.due_days} days`}
      </span>
    ),
  },
  {
    key: "early_payment_discount",
    label: "Early payment offer",
    render: (row) =>
      row.early_payment_discount ? (
        <span className="term-discount-pill">
          {row.discount_percentage}% off
        </span>
      ) : (
        <span className="no-discount-label">No discount</span>
      ),
  },
  {
    key: "discount_days",
    label: "Discount window",
    render: (row) =>
      row.early_payment_discount ? (
        `${row.discount_days} days`
      ) : (
        <span className="table-dash">—</span>
      ),
  },
  {
    key: "early_pay_discount_computation",
    label: "Calculated on",
    render: (row) =>
      row.early_payment_discount ? (
        <span className="computation-label">
          {row.early_pay_discount_computation === "base_amount"
            ? "Base amount"
            : "Total amount"}
        </span>
      ) : (
        <span className="table-dash">—</span>
      ),
  },
];

export default function PaymentTermsPage() {
  return (
    <CrudPage
      title="Payment terms"
      entityName="payment term"
      description="Set when invoices are due and configure early-payment savings."
      api={paymentTermsApi}
      fields={FIELDS}
      columns={COLUMNS}
      noDelete
      tableClassName="terms-table-shell"
      summary={(rows) => (
        <div className="admin-summary-strip">
          <span>
            <b>{rows.length}</b> payment terms
          </span>
          <span>
            <b>{rows.filter((row) => row.early_payment_discount).length}</b>{" "}
            offer early-payment savings
          </span>
          <span>
            <b>{rows.filter((row) => Number(row.due_days) === 0).length}</b>{" "}
            immediate payment
          </span>
        </div>
      )}
    />
  );
}
