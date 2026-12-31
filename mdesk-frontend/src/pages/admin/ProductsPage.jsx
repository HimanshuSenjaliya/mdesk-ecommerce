import { productsApi } from "../../api/admin.api";
import CrudPage from "../../components/admin/CrudPage";
import ProductImage from "../../components/common/ProductImage";
import { CATEGORIES, MATERIALS, PRODUCT_TYPES } from "../../constants/options";
import { money } from "../../utils/format";
import { toImageList } from "../../utils/images";

const FIELDS = [
  {
    key: "product_name",
    label: "Product name",
    required: true,
    group: "Product details",
  },
  {
    key: "product_category",
    label: "Category",
    type: "select",
    options: CATEGORIES,
    required: true,
    group: "Product details",
  },
  {
    key: "product_type",
    label: "Type",
    type: "select",
    options: PRODUCT_TYPES,
    required: true,
    group: "Product details",
  },
  {
    key: "material",
    label: "Material",
    type: "select",
    options: MATERIALS,
    group: "Product details",
  },
  {
    key: "colors",
    label: "Available colours",
    type: "tags",
    def: [],
    group: "Product details",
  },
  {
    key: "current_stock",
    label: "Current stock",
    type: "num",
    def: 0,
    min: 0,
    required: true,
    group: "Inventory & pricing",
  },
  {
    key: "sales_price",
    label: "Sales price (₹)",
    type: "num",
    min: 0,
    required: true,
    group: "Inventory & pricing",
  },
  {
    key: "sales_tax",
    label: "Sales tax (%)",
    type: "num",
    def: 5,
    min: 0,
    required: true,
    group: "Inventory & pricing",
  },
  {
    key: "purchase_price",
    label: "Purchase price (₹)",
    type: "num",
    min: 0,
    required: true,
    group: "Inventory & pricing",
  },
  {
    key: "purchase_tax",
    label: "Purchase tax (%)",
    type: "num",
    def: 5,
    min: 0,
    required: true,
    group: "Inventory & pricing",
  },
  {
    key: "published",
    label: "Publish this product on the website",
    type: "check",
    group: "Store listing",
  },
  {
    key: "images",
    label: "Product images",
    type: "images",
    def: [],
    group: "Store listing",
  },
];
const COLUMNS = [
  {
    key: "images",
    label: "Image",
    render: (r) => (
      <ProductImage
        variant="thumb"
        image={toImageList(r.images)[0]}
        color={r.colors?.[0]}
      />
    ),
  },
  {
    key: "product_name",
    label: "Product",
    render: (row) => (
      <div className="product-name-cell">
        <b>{row.product_name}</b>
        <span>
          {[row.material, ...(row.colors || [])].filter(Boolean).join(" · ") ||
            "No product details"}
        </span>
      </div>
    ),
  },
  {
    key: "product_category",
    label: "Category",
    render: (row) => (
      <span className="product-category-tag">{row.product_category}</span>
    ),
  },
  {
    key: "product_type",
    label: "Type",
    render: (row) => (
      <span className="product-type-label">{row.product_type}</span>
    ),
  },
  {
    key: "current_stock",
    label: "Inventory",
    render: (row) => (
      <div
        className={`inventory-cell${row.current_stock <= 5 ? " inventory-low" : ""}`}
      >
        <b>{row.current_stock}</b>
        <span>{row.current_stock <= 5 ? "Low stock" : "In stock"}</span>
      </div>
    ),
  },
  {
    key: "sales_price",
    label: "Price",
    render: (row) => (
      <b className="admin-product-price">{money(row.sales_price)}</b>
    ),
  },
  {
    key: "published",
    label: "Store status",
    render: (r) => (
      <span
        className={`publish-status${r.published ? " is-live" : " is-hidden"}`}
      >
        <i />
        {r.published ? "Published" : "Hidden"}
      </span>
    ),
  },
];

export default function ProductsPage() {
  return (
    <CrudPage
      title="Products"
      entityName="product"
      api={productsApi}
      fields={FIELDS}
      columns={COLUMNS}
      description="Keep your clothing catalog, inventory and storefront listings up to date."
      tableClassName="product-table-shell"
      validate={(form) => {
        const colors = Array.isArray(form.colors) ? form.colors : [];
        if (colors.some((color) => !/^[a-z][a-z -]*$/i.test(color.trim())))
          return {
            colors:
              "Use colour names only. Remove any invalid colour before saving.",
          };
        const sales = Number(form.sales_price);
        const purchase = Number(form.purchase_price);
        if (
          form.sales_price === "" ||
          form.purchase_price === "" ||
          !Number.isFinite(sales) ||
          !Number.isFinite(purchase)
        )
          return { sales_price: "Enter both purchase price and sales price." };
        if (sales <= purchase)
          return {
            sales_price: "Sales price must be greater than purchase price.",
          };
        return null;
      }}
      summary={(rows) => (
        <div className="product-admin-stats">
          <article>
            <span className="admin-stat-icon">▦</span>
            <div>
              <small>CATALOG ITEMS</small>
              <b>{rows.length}</b>
            </div>
          </article>
          <article>
            <span className="admin-stat-icon live-icon">●</span>
            <div>
              <small>LIVE ON STORE</small>
              <b>{rows.filter((row) => row.published).length}</b>
            </div>
          </article>
          <article>
            <span className="admin-stat-icon stock-icon">↗</span>
            <div>
              <small>UNITS IN STOCK</small>
              <b>
                {rows.reduce(
                  (sum, row) => sum + Number(row.current_stock || 0),
                  0,
                )}
              </b>
            </div>
          </article>
        </div>
      )}
      rowActions={(row, reload, setError) => (
        <button
          className="ghost publish-action"
          onClick={() =>
            productsApi
              .setPublished(row.id, !row.published)
              .then(reload)
              .catch((e) => setError(e.message))
          }
        >
          {row.published ? "Unpublish" : "Publish"}
        </button>
      )}
    />
  );
}
