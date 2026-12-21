import { Link } from "react-router-dom";
import { money } from "../../utils/format";
import { toImageList } from "../../utils/images";
import ProductImage from "../common/ProductImage";
import AddToCart from "./AddToCart";

export default function ProductCard({ product: p }) {
  const to = `/product/${p.id}`; // clicking the picture or the name opens the product page
  return (
    <article className="card">
      <Link to={to} className="card-link" aria-label={`View ${p.product_name}`}>
        <div className="img-wrap">
          <ProductImage
            image={toImageList(p.images)[0]}
            color={p.colors?.[0]}
            label={p.product_type}
          />
        </div>
      </Link>
      <h4>
        <Link to={to}>{p.product_name}</Link>
      </h4>
      <p className="muted">
        {p.product_category} · {p.product_type} · {p.material}
      </p>
      <p className="muted">{(p.colors || []).join(", ")}</p>
      <div className="between">
        <b>{money(p.sales_price)}</b>
        <AddToCart product={p} />
      </div>
      {p.current_stock > 0 && p.current_stock <= 5 && (
        <small className="warn">Only {p.current_stock} left</small>
      )}
    </article>
  );
}
