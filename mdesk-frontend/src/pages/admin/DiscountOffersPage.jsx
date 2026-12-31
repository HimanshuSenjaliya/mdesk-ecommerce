import { offersApi } from "../../api/admin.api";
import CrudPage from "../../components/admin/CrudPage";

const dateLabel = (value) => {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
const offerState = (row) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(`${String(row.start_date).slice(0, 10)}T12:00:00`);
  const end = new Date(`${String(row.end_date).slice(0, 10)}T12:00:00`);
  return today < start ? "upcoming" : today > end ? "ended" : "active";
};

const FIELDS = [
  { key: "name", label: "Name" },
  { key: "discount_percentage", label: "Discount %", type: "num" },
  { key: "start_date", label: "Start date", type: "date" },
  { key: "end_date", label: "End date", type: "date" },
  {
    key: "available_on",
    label: "Available on",
    type: "select",
    options: ["sales", "website"],
  },
];
const COLUMNS = [
  {
    key: "name",
    label: "Offer",
    render: (row) => (
      <div className="offer-name-cell">
        <span className="offer-icon">%</span>
        <b>{row.name}</b>
      </div>
    ),
  },
  {
    key: "discount_percentage",
    label: "Discount",
    render: (row) => (
      <span className="offer-percent">
        {row.discount_percentage}% <small>off</small>
      </span>
    ),
  },
  {
    key: "start_date",
    label: "Offer period",
    render: (row) => (
      <div className="offer-period-cell">
        <b>{dateLabel(row.start_date)}</b>
        <span>through {dateLabel(row.end_date)}</span>
      </div>
    ),
  },
  {
    key: "available_on",
    label: "Channel",
    render: (row) => (
      <span className={`offer-channel offer-channel-${row.available_on}`}>
        {row.available_on === "website" ? "Website" : "Sales"}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className={`offer-state offer-state-${offerState(row)}`}>
        <i />
        {offerState(row)}
      </span>
    ),
  },
];

export default function DiscountOffersPage() {
  return (
    <CrudPage
      title="Discount offers"
      entityName="discount offer"
      description="Create time-limited savings and choose where each offer can be used."
      api={offersApi}
      fields={FIELDS}
      columns={COLUMNS}
      tableClassName="offers-table-shell"
      summary={(rows) => (
        <div className="admin-summary-strip">
          <span>
            <b>{rows.filter((row) => offerState(row) === "active").length}</b>{" "}
            active now
          </span>
          <span>
            <b>{rows.filter((row) => offerState(row) === "upcoming").length}</b>{" "}
            upcoming
          </span>
          <span>
            <b>{rows.length}</b> total offers
          </span>
        </div>
      )}
    />
  );
}
