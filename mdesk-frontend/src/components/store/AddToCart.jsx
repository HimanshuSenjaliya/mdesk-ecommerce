import { useCart } from "../../context/CartContext";
import Stepper from "../common/Stepper";

export default function AddToCart({ product, color }) {
  const { addToCart, setQty, qtyOf, items } = useCart();
  const selectedColor = color ?? product.colors?.[0] ?? "";
  const qty = qtyOf(product.id, selectedColor);
  const otherColorQty = items
    .filter((item) => item.id === product.id && item.color !== selectedColor)
    .reduce((sum, item) => sum + item.qty, 0);
  const maxQty = Math.max(0, product.current_stock - otherColorQty);

  if (maxQty <= 0 && qty === 0)
    return <span className="muted">Out of stock</span>;
  if (qty > 0)
    return (
      <Stepper
        qty={qty}
        max={maxQty}
        onChange={(nextQty) => setQty(product.id, selectedColor, nextQty)}
      />
    );
  return (
    <button onClick={() => addToCart(product, selectedColor)}>
      Add to cart
    </button>
  );
}
