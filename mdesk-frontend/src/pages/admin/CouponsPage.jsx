import { contactsApi, couponsApi, offersApi } from "../../api/admin.api";
import CrudPage from "../../components/admin/CrudPage";
import { useFetch } from "../../hooks/useFetch";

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

const FIELDS = [
  { key: "offer_id", label: "Discount offer", type: "ref", refApi: offersApi },
  { key: "code", label: "Code" },
  { key: "expiration_date", label: "Expiration date", type: "date" },
  {
    key: "contact_id",
    label: "Only for contact",
    type: "ref",
    refApi: contactsApi,
    nullable: true,
  },
];
export default function CouponsPage() {
  const offers = useFetch(offersApi.list, []);
  const contacts = useFetch(contactsApi.list, []);
  const columns = [
    {
      key: "code",
      label: "Coupon code",
      render: (row) => <span className="coupon-code-cell">{row.code}</span>,
    },
    {
      key: "offer_id",
      label: "Offer",
      render: (row) => (
        <span className="coupon-offer-cell">
          {offers.data?.find((offer) => offer.id === row.offer_id)?.name ||
            `Offer #${row.offer_id}`}
        </span>
      ),
    },
    {
      key: "expiration_date",
      label: "Expires",
      render: (row) => dateLabel(row.expiration_date),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span className={`coupon-status coupon-${row.status}`}>
          <i />
          {row.status}
        </span>
      ),
    },
    {
      key: "contact_id",
      label: "Assigned to",
      render: (row) =>
        row.contact_id ? (
          contacts.data?.find((contact) => contact.id === row.contact_id)
            ?.name || `Contact #${row.contact_id}`
        ) : (
          <span className="coupon-anyone">Any customer</span>
        ),
    },
  ];
  return (
    <CrudPage
      title="Coupon codes"
      entityName="coupon"
      description="Create and manage single-use coupon codes for your promotions."
      api={couponsApi}
      fields={FIELDS}
      columns={columns}
      tableClassName="coupons-table-shell"
      summary={(rows) => (
        <div className="admin-summary-strip">
          <span>
            <b>{rows.length}</b> coupons
          </span>
          <span>
            <b>{rows.filter((row) => row.status === "unused").length}</b> ready
            to use
          </span>
          <span>
            <b>{rows.filter((row) => row.status === "used").length}</b> redeemed
          </span>
        </div>
      )}
    />
  );
}
