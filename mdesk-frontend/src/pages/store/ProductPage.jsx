import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { storeApi } from "../../api/store.api";
import AddToCart from "../../components/store/AddToCart";
import ImageGallery from "../../components/store/ImageGallery";
import { COLOR_SWATCHES } from "../../constants/options";
import { useCart } from "../../context/CartContext";
import { useFetch } from "../../hooks/useFetch";
import { money } from "../../utils/format";
import { toImageList } from "../../utils/images";

export default function ProductPage() {
  const { id } = useParams();
  const { syncProducts } = useCart();
  const {
    data: p,
    error,
    loading,
  } = useFetch(() => storeApi.getProduct(id), [id]);

  // If this product is already in the cart, refresh its saved image / price / stock.
  useEffect(() => {
    if (p) syncProducts([p]);
  }, [p]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <p className="muted">Loading...</p>;
  if (error || !p)
    return (
      <>
        <p className="empty">This product is not available any more.</p>
        <Link to="/">← Back to shop</Link>
      </>
    );

  const lowStock = p.current_stock > 0 && p.current_stock <= 5;
  return (
    <>
      <p className="crumbs">
        <Link to="/">← Back to shop</Link>
      </p>
      <div className="pdp">
        <ImageGallery
          key={p.id}
          images={toImageList(p.images)}
          name={p.product_name}
          color={p.colors?.[0]}
          label={p.product_type}
        />
        <div className="pdp-info">
          <div className="tags">
            {[p.product_category, p.product_type, p.material]
              .filter(Boolean)
              .map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
          </div>
          <h1>{p.product_name}</h1>
          <p className="price">
            {money(p.sales_price)}{" "}
            <small className="muted">+ {Number(p.sales_tax)}% tax</small>
          </p>

          {(p.colors || []).length > 0 && (
            <div className="pdp-row">
              <span className="muted">Colours</span>
              <div className="dots">
                {p.colors.map((c) => (
                  <span className="dot" key={c}>
                    <i
                      style={{
                        background:
                          COLOR_SWATCHES[c.toLowerCase()] || "#d8d3c8",
                      }}
                    />
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p
            className={p.current_stock <= 0 ? "err" : lowStock ? "warn" : "ok"}
          >
            {p.current_stock <= 0
              ? "Out of stock"
              : lowStock
                ? `Only ${p.current_stock} left`
                : "In stock"}
          </p>
          <div className="pdp-buy">
            <AddToCart product={p} />
            <Link to="/cart" className="muted">
              View cart
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
