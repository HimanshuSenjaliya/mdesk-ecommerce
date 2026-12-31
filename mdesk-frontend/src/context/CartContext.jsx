import { createContext, useContext, useEffect, useState } from "react";
import { toImageList } from "../utils/images";
import { readStorage, writeStorage } from "../utils/storage";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

/** The fields of a product that the cart shows (name, price, image, stock). */
const snapshot = (p, color) => ({
  name: p.product_name,
  price: p.sales_price,
  tax: p.sales_tax,
  image: toImageList(p.images)[0] || "",
  color: color ?? p.colors?.[0] ?? "",
  stock: p.current_stock,
});

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStorage("cart", []));
  useEffect(() => writeStorage("cart", items), [items]);

  /** Adds units to a product-colour variant (never beyond available stock). */
  const addToCart = (product, color, quantity = 1) =>
    setItems((current) => {
      const selectedColor = color ?? product.colors?.[0] ?? "";
      const existing = current.find(
        (i) => i.id === product.id && i.color === selectedColor,
      );
      const otherVariantsQty = current
        .filter((i) => i.id === product.id && i.color !== selectedColor)
        .reduce((sum, item) => sum + item.qty, 0);
      const variantMax = Math.max(0, product.current_stock - otherVariantsQty);
      if (existing)
        return current.map((i) =>
          i.id === product.id && i.color === selectedColor
            ? {
                ...i,
                ...snapshot(product, selectedColor),
                qty: Math.min(i.qty + quantity, variantMax),
              }
            : i,
        );
      return [
        ...current,
        {
          id: product.id,
          ...snapshot(product, selectedColor),
          qty: Math.min(quantity, variantMax),
        },
      ];
    });

  /** Sets a quantity; below 1 removes the item. */
  const setQty = (id, color, qty) =>
    setItems((current) =>
      qty < 1
        ? current.filter((i) => !(i.id === id && i.color === color))
        : current.map((i) => {
            if (i.id !== id || i.color !== color) return i;
            const otherVariantsQty = current
              .filter((other) => other.id === id && other.color !== color)
              .reduce((sum, item) => sum + item.qty, 0);
            return {
              ...i,
              qty: Math.min(
                qty,
                Math.max(1, (i.stock ?? qty) - otherVariantsQty),
              ),
            };
          }),
    );

  /**
   * The cart is saved in the browser, so its copy of a product can go out of date (image added later,
   * price or stock changed). Call this with fresh storefront products to refresh the cart items.
   */
  const syncProducts = (products) =>
    setItems((current) => {
      const remaining = new Map();
      return current
        .map((item) => {
          const fresh = products.find((p) => p.id === item.id);
          if (!fresh) return item;
          if (!remaining.has(item.id))
            remaining.set(item.id, fresh.current_stock);
          const available = remaining.get(item.id);
          const qty =
            fresh.current_stock > 0 ? Math.min(item.qty, available) : item.qty;
          if (fresh.current_stock > 0)
            remaining.set(item.id, Math.max(0, available - qty));
          return {
            ...item,
            ...snapshot(
              fresh,
              fresh.colors?.includes(item.color) ? item.color : undefined,
            ),
            qty,
          };
        })
        .filter((item) => item.qty > 0);
    });

  const value = {
    items,
    addToCart,
    setQty,
    syncProducts,
    clearCart: () => setItems([]),
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.price * i.qty, 0),
    qtyOf: (id, color) =>
      items.find((i) => i.id === id && i.color === (color ?? ""))?.qty || 0,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
