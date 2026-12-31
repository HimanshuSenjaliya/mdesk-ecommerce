import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { money } from "../../utils/format";
import ProductImage from "../common/ProductImage";
import Stepper from "../common/Stepper";

export default function CartRow({ item }) {
  const { setQty } = useCart();
  return (
    <article className="cart-item">
      <Link to={`/product/${item.id}`} className="cart-item-image">
        <ProductImage variant="thumb" image={item.image} color={item.color} />
      </Link>
      <div className="cart-item-info">
        <Link to={`/product/${item.id}`} className="cart-item-name">
          {item.name}
        </Link>
        {item.color && (
          <span className="cart-item-color">
            Colour: <b>{item.color}</b>
          </span>
        )}
        <span className="cart-item-stock">
          {item.stock > 0 ? "In stock" : "Check availability"}
        </span>
        <button
          className="remove-item"
          onClick={() => setQty(item.id, item.color, 0)}
        >
          Remove
        </button>
      </div>
      <div className="cart-item-price">
        <span className="mobile-label">Price</span>
        <b>{money(item.price)}</b>
      </div>
      <div className="cart-item-qty">
        <span className="mobile-label">Quantity</span>
        <Stepper
          qty={item.qty}
          max={item.stock ?? 99}
          onChange={(q) => setQty(item.id, item.color, q)}
        />
      </div>
      <div className="cart-item-total">
        <span className="mobile-label">Item total</span>
        <b>{money(item.price * item.qty)}</b>
      </div>
    </article>
  );
}
