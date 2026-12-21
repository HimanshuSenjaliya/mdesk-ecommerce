import { useCart } from "../../context/CartContext";
import Stepper from "../common/Stepper";

/** "Add to cart" button that turns into a "− 2 +" stepper once the product is in the cart. */
export default function AddToCart({ product: p }) {
  const { addToCart, setQty, qtyOf } = useCart();
  const qty = qtyOf(p.id);

  if (p.current_stock <= 0) return <span className="muted">Out of stock</span>;
  if (qty > 0)
    return (
      <Stepper
        qty={qty}
        max={p.current_stock}
        onChange={(q) => (q > qty ? addToCart(p) : setQty(p.id, q))}
      />
    );
  return <button onClick={() => addToCart(p)}>Add to cart</button>;
}
