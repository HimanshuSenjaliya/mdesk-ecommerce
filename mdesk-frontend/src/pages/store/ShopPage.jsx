import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { storeApi } from "../../api/store.api";
import Alert from "../../components/common/Alert";
import FilterPanel, { EMPTY_FILTERS } from "../../components/store/FilterPanel";
import ProductCard from "../../components/store/ProductCard";
import { useCart } from "../../context/CartContext";
import { useFetch } from "../../hooks/useFetch";

export default function ShopPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState("featured");
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim().toLowerCase();
  const { syncProducts } = useCart();
  const { data: products, error } = useFetch(
    () => storeApi.listProducts(filters),
    [filters],
  );
  useEffect(() => {
    setFilters((current) => ({
      ...current,
      category: searchParams.get("category") || "",
      type: searchParams.get("type") || "",
    }));
  }, [searchParams]);
  const visibleProducts = useMemo(() => {
    const list = (products || []).filter(
      (p) =>
        !query ||
        [
          p.product_name,
          p.product_category,
          p.product_type,
          p.material,
          ...(p.colors || []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
    );
    if (sort === "price-low")
      return [...list].sort(
        (a, b) => Number(a.sales_price) - Number(b.sales_price),
      );
    if (sort === "price-high")
      return [...list].sort(
        (a, b) => Number(b.sales_price) - Number(a.sales_price),
      );
    return list;
  }, [products, query, sort]);
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  useEffect(() => {
    if (!filterOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.classList.add("drawer-open");
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.classList.remove("drawer-open");
    };
  }, [filterOpen]);

  // Keep items already in the cart up to date with what the store shows now (image, price, stock).
  useEffect(() => {
    if (products) syncProducts(products);
  }, [products]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">THE MDESK EDIT · NEW SEASON</span>
          <h1>Good fits for every day.</h1>
          <p>
            Everyday shirts, kurtas and more. Find your next favourite, all in
            one place.
          </p>
        </div>
        <div className="hero-note">
          <b>Easy shopping</b>
          <span>Secure checkout</span>
          <span>Invoices whenever you need them</span>
        </div>
      </section>
      <section className="results-section">
        <div className="results-heading">
          <div className="results-title">
            <span className="eyebrow">MADE FOR YOUR EVERYDAY</span>
            <h2>
              {query
                ? `Results for “${searchParams.get("q")}”`
                : "Shop all clothing"}
            </h2>
            <p>{visibleProducts.length} styles to explore</p>
          </div>
          <div className="results-tools">
            <button
              className={`filter-trigger${activeFilterCount ? " has-filters" : ""}`}
              onClick={() => setFilterOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={filterOpen}
            >
              <span className="filter-trigger-icon" aria-hidden="true">
                ☷
              </span>{" "}
              Filters{activeFilterCount > 0 && <b>{activeFilterCount}</b>}
            </button>
            {/*<label className="sort-control">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>*/}
          </div>
        </div>
        {activeFilterCount > 0 && (
          <div className="active-filter-row">
            <span>Active filters</span>
            {Object.entries(filters)
              .filter(([, value]) => value)
              .map(([key, value]) => (
                <button
                  key={key}
                  onClick={() =>
                    setFilters((current) => ({ ...current, [key]: "" }))
                  }
                >
                  {key === "min"
                    ? `Min ₹${value}`
                    : key === "max"
                      ? `Max ₹${value}`
                      : value}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            <button
              className="clear-all-filters"
              onClick={() => setFilters(EMPTY_FILTERS)}
            >
              Clear all
            </button>
          </div>
        )}
        <Alert>{error}</Alert>
        {visibleProducts.length === 0 && (
          <p className="empty">
            No products match these filters. Try clearing one.
          </p>
        )}
        <div className="grid">
          {visibleProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
      {filterOpen && (
        <div
          className="drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setFilterOpen(false);
          }}
        >
          <FilterPanel
            filters={filters}
            onChange={setFilters}
            onClose={() => setFilterOpen(false)}
            resultCount={visibleProducts.length}
          />
        </div>
      )}
    </>
  );
}
