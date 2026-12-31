import { contactsApi } from "../../api/admin.api";
import CrudPage from "../../components/admin/CrudPage";

const FIELDS = [
  { key: "name", label: "Name", required: true },
  {
    key: "type",
    label: "Type",
    type: "select",
    options: ["customer", "vendor", "both"],
    required: true,
  },
  { key: "email", label: "Email" },
  { key: "mobile", label: "Mobile" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "pincode", label: "Pincode" },
];
const COLUMNS = [
  {
    key: "name",
    label: "Contact",
    render: (row) => (
      <div className="contact-name-cell">
        <span className="contact-avatar">
          {(row.name || "?").trim().charAt(0).toUpperCase()}
        </span>
        <b>{row.name}</b>
      </div>
    ),
  },
  {
    key: "type",
    label: "Type",
    render: (row) => (
      <span className={`contact-type contact-type-${row.type}`}>
        {row.type}
      </span>
    ),
  },
  {
    key: "email",
    label: "Email",
    render: (row) =>
      row.email ? (
        <a className="contact-email" href={`mailto:${row.email}`}>
          {row.email}
        </a>
      ) : (
        <span className="table-dash">—</span>
      ),
  },
  {
    key: "mobile",
    label: "Phone",
    render: (row) => row.mobile || <span className="table-dash">—</span>,
  },
  {
    key: "city",
    label: "Location",
    render: (row) => (
      <span className="contact-location">
        {[row.city, row.state].filter(Boolean).join(", ") || "—"}
      </span>
    ),
  },
];

export default function ContactsPage() {
  return (
    <CrudPage
      title="Contacts"
      entityName="contact"
      description="Manage the customers and vendors connected to your store."
      api={contactsApi}
      fields={FIELDS}
      columns={COLUMNS}
      tableClassName="contacts-table-shell"
      summary={(rows) => (
        <div className="admin-summary-strip">
          <span>
            <b>{rows.length}</b> total contacts
          </span>
          <span>
            <b>
              {
                rows.filter(
                  (row) => row.type === "customer" || row.type === "both",
                ).length
              }
            </b>{" "}
            customers
          </span>
          <span>
            <b>
              {
                rows.filter(
                  (row) => row.type === "vendor" || row.type === "both",
                ).length
              }
            </b>{" "}
            vendors
          </span>
        </div>
      )}
    />
  );
}
