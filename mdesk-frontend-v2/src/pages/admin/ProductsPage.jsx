import { productsApi } from "../../api/admin.api";
import CrudPage from "../../components/admin/CrudPage";
import ProductImage from "../../components/common/ProductImage";
import { CATEGORIES, MATERIALS, PRODUCT_TYPES } from "../../constants/options";
import { toImageList } from "../../utils/images";

const FIELDS = [
  { key: "product_name", label: "Name" },
  {
    key: "product_category",
    label: "Category",
    type: "select",
    options: CATEGORIES,
  },
  {
    key: "product_type",
    label: "Type",
    type: "select",
    options: PRODUCT_TYPES,
  },
  { key: "material", label: "Material", type: "select", options: MATERIALS },
  { key: "colors", label: "Colours (comma separated)", type: "tags" },
  { key: "current_stock", label: "Current stock", type: "num", def: 0 },
  { key: "sales_price", label: "Sales price", type: "num" },
  { key: "sales_tax", label: "Sales tax %", type: "num", def: 5 },
  { key: "purchase_price", label: "Purchase price", type: "num" },
  { key: "purchase_tax", label: "Purchase tax %", type: "num", def: 5 },
  { key: "published", label: "Published on website", type: "check" },
  {
    key: "images",
    label: "Product images",
    type: "images",
    def: [],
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
  { key: "product_name", label: "Name" },
  { key: "product_category", label: "Category" },
  { key: "product_type", label: "Type" },
  { key: "current_stock", label: "Stock" },
  { key: "sales_price", label: "Price" },
  {
    key: "published",
    label: "Published",
    render: (r) => (r.published ? "Yes" : "No"),
  },
];

export default function ProductsPage() {
  return (
    <CrudPage
      title="Products"
      api={productsApi}
      fields={FIELDS}
      columns={COLUMNS}
      rowActions={(row, reload, setError) => (
        <button
          className="ghost"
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
