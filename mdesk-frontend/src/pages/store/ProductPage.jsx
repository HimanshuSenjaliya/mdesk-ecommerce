import { useEffect, useState } from "react";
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
  const [selectedColor, setSelectedColor] = useState("");
  const { syncProducts } = useCart();
  const {
    data: product,
    error,
    loading,
  } = useFetch(() => storeApi.getProduct(id), [id]);

  useEffect(() => {
    if (!product) return;
    syncProducts([product]);
    setSelectedColor((current) =>
      product.colors?.includes(current) ? current : product.colors?.[0] || "",
    );
  }, [product]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading)
    return (
      <div className="product-loading">
        <span className="loading-dot" /> Loading product details…
      </div>
    );
  if (error || !product)
    return (
      <>
        <p className="empty">This product is not available any more.</p>
        <Link to="/">← Back to shop</Link>
      </>
    );

  const lowStock = product.current_stock > 0 && product.current_stock <= 5;
  return (
    <>
      <p className="crumbs">
        <Link to="/">← Back to shop</Link>
      </p>
      <div className="pdp product-detail-layout">
        <ImageGallery
          key={product.id}
          images={toImageList(product.images)}
          name={product.product_name}
          color={selectedColor || product.colors?.[0]}
          label={product.product_type}
        />
        <section className="pdp-info product-detail-panel">
          <span className="product-overline">MDESK EVERYDAY COLLECTION</span>
          <div className="tags">
            {[product.product_category, product.product_type, product.material]
              .filter(Boolean)
              .map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
          </div>
          <h1>{product.product_name}</h1>
          <p className="price">
            {money(product.sales_price)}{" "}
            <small className="muted">+ {Number(product.sales_tax)}% tax</small>
          </p>
          {(product.colors || []).length > 0 && (
            <fieldset className="pdp-row color-picker">
              <legend>
                Choose a colour <span>{selectedColor}</span>
              </legend>
              <div className="color-options">
                {product.colors.map((color) => {
                  const swatch =
                    COLOR_SWATCHES[color.toLowerCase()] || "#d8d3c8";
                  return (
                    <button
                      type="button"
                      key={color}
                      className={`color-choice${selectedColor === color ? " selected" : ""}`}
                      aria-pressed={selectedColor === color}
                      onClick={() => setSelectedColor(color)}
                    >
                      <i style={{ "--swatch": swatch }} />
                      <span>{color}</span>
                      {selectedColor === color && <b aria-hidden="true">✓</b>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}
          <p
            className={`stock-message${lowStock ? " low-stock" : ""}${product.current_stock <= 0 ? " out-stock" : ""}`}
          >
            <span aria-hidden="true">●</span>
            {product.current_stock <= 0
              ? "Out of stock"
              : lowStock
                ? `Only ${product.current_stock} left · order soon`
                : `${product.current_stock} available`}
          </p>
          <div className="pdp-buy">
            <AddToCart product={product} color={selectedColor} />
            <Link to="/cart" className="view-cart-link">
              View cart <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="product-assurance">
            <span>✓ Secure checkout</span>
            <span>✓ Invoice included</span>
          </div>
        </section>
      </div>
    </>
  );
}
