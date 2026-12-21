import { createContext, useContext, useEffect, useState } from "react";
import { toImageList } from "../utils/images";
import { readStorage, writeStorage } from "../utils/storage";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

/** The fields of a product that the cart shows (name, price, image, stock). */
const snapshot = (p) => ({
  name: p.product_name,
  price: p.sales_price,
  tax: p.sales_tax,
  image: toImageList(p.images)[0] || "",
  color: p.colors?.[0] || "",
  stock: p.current_stock,
});

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStorage("cart", []));
  useEffect(() => writeStorage("cart", items), [items]);

  /** Adds one unit (never beyond available stock). */
  const addToCart = (product) =>
    setItems((current) => {
      const existing = current.find((i) => i.id === product.id);
      if (existing)
        return current.map((i) =>
          i.id === product.id
            ? {
                ...i,
                ...snapshot(product),
                qty: Math.min(i.qty + 1, product.current_stock),
              }
            : i,
        );
      return [...current, { id: product.id, ...snapshot(product), qty: 1 }];
    });

  /** Sets a quantity; below 1 removes the item. */
  const setQty = (id, qty) =>
    setItems((current) =>
      qty < 1
        ? current.filter((i) => i.id !== id)
        : current.map((i) => (i.id === id ? { ...i, qty } : i)),
    );

  /**
   * The cart is saved in the browser, so its copy of a product can go out of date (image added later,
   * price or stock changed). Call this with fresh storefront products to refresh the cart items.
   */
  const syncProducts = (products) =>
    setItems((current) =>
      current.map((item) => {
        const fresh = products.find((p) => p.id === item.id);
        if (!fresh) return item;
        return {
          ...item,
          ...snapshot(fresh),
          qty:
            fresh.current_stock > 0
              ? Math.min(item.qty, fresh.current_stock)
              : item.qty,
        };
      }),
    );

  const value = {
    items,
    addToCart,
    setQty,
    syncProducts,
    clearCart: () => setItems([]),
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.price * i.qty, 0),
    qtyOf: (id) => items.find((i) => i.id === id)?.qty || 0,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
