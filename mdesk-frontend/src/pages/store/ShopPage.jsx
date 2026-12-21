import { useEffect, useState } from "react";
import { storeApi } from "../../api/store.api";
import Alert from "../../components/common/Alert";
import FilterPanel, { EMPTY_FILTERS } from "../../components/store/FilterPanel";
import ProductCard from "../../components/store/ProductCard";
import { useCart } from "../../context/CartContext";
import { useFetch } from "../../hooks/useFetch";

export default function ShopPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const { syncProducts } = useCart();
  const { data: products, error } = useFetch(
    () => storeApi.listProducts(filters),
    [filters],
  );

  // Keep items already in the cart up to date with what the store shows now (image, price, stock).
  useEffect(() => {
    if (products) syncProducts(products);
  }, [products]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <section className="hero">
        <h1>Everyday clothes, cut for how you live.</h1>
        <p>
          Shirts, kurtas, pants and more. Pay once, download your invoice any
          time.
        </p>
      </section>
      <div className="shop">
        <FilterPanel filters={filters} onChange={setFilters} />
        <section>
          <Alert>{error}</Alert>
          {products?.length === 0 && (
            <p className="empty">
              No products match these filters. Try clearing one.
            </p>
          )}
          <div className="grid">
            {(products || []).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
