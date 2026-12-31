import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { storeApi } from "../../api/store.api";
import Alert from "../../components/common/Alert";
import CartRow from "../../components/store/CartRow";
import CouponBox from "../../components/store/CouponBox";
import OrderSummary from "../../components/store/OrderSummary";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

export default function CartPage() {
  const { items, subtotal, clearCart, syncProducts } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applied, setApplied] = useState("");
  const [price, setPrice] = useState(null);
  const [message, setMessage] = useState({ type: "error", text: "" });
  const [busy, setBusy] = useState(false);
  // Refresh the cart's saved copy of each product (image, price, stock) when the page opens.
  useEffect(() => {
    storeApi
      .listProducts({})
      .then(syncProducts)
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const payload = items.map((i) => ({
    productId: i.id,
    qty: i.qty,
    color: i.color || undefined,
  }));
  const cartKey = JSON.stringify(payload) + applied;

  // Server-side pricing (tax, discount, total). Only possible when logged in.
  useEffect(() => {
    if (!user || !items.length) {
      setPrice(null);
      return;
    }
    storeApi
      .priceCart(payload, applied)
      .then(setPrice)
      .catch((e) => {
        setMessage({ type: "error", text: e.message });
        setApplied("");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartKey, user]);

  const applyCoupon = async (code) => {
    if (!user) return navigate("/login");
    try {
      await storeApi.priceCart(payload, code);
      setApplied(code);
      setMessage({ type: "success", text: "Coupon applied." });
    } catch (e) {
      setMessage({ type: "error", text: e.message });
    }
  };

  // DEMO payment: a fake gateway reference. Replace with a real gateway (e.g. Razorpay) in production.
  const pay = async () => {
    if (!user) return navigate("/login");
    setBusy(true);
    setMessage({ type: "error", text: "" });
    try {
      await storeApi.checkout(payload, applied, "pay_" + Date.now());
      clearCart();
      navigate("/account", { state: { paid: true } });
    } catch (e) {
      setMessage({ type: "error", text: e.message });
    } finally {
      setBusy(false);
    }
  };

  if (!items.length)
    return (
      <section className="empty-cart">
        <div className="empty-cart-icon" aria-hidden="true">
          🛍
        </div>
        <span className="eyebrow">YOUR BAG IS WAITING</span>
        <h1>Your cart is empty</h1>
        <p>Find something you’ll love and it’ll show up here.</p>
        <Link className="shop-cta" to="/">
          Explore the collection
        </Link>
      </section>
    );

  return (
    <div className="cart-page">
      <div className="cart-heading">
        <div>
          <span className="eyebrow">ALMOST YOURS</span>
          <h1>Your shopping bag</h1>
          <p>
            {items.length} {items.length === 1 ? "item" : "items"} ·{" "}
            {items.reduce((sum, item) => sum + item.qty, 0)} pieces
          </p>
        </div>
        <Link className="continue-shopping" to="/">
          ← Continue shopping
        </Link>
      </div>
      <div className="cart-layout">
        <section className="cart-list">
          <div className="cart-list-heading">
            <h2>Items in your bag</h2>
            <span>Price · Quantity · Total</span>
          </div>
          {items.map((item) => (
            <CartRow
              key={`${item.id}-${item.color || "default"}`}
              item={item}
            />
          ))}
        </section>
        <aside className="checkout-card">
          <span className="eyebrow">CHECKOUT</span>
          <h2>Order summary</h2>
          <CouponBox applied={applied} onApply={applyCoupon} />
          <Alert type={message.type}>{message.text}</Alert>
          <OrderSummary price={price} estimate={subtotal} />
          {!user && (
            <p className="login-hint">
              Log in to see tax, apply coupons and complete your order.
            </p>
          )}
          <button className="checkout-button" disabled={busy} onClick={pay}>
            {busy
              ? "Processing…"
              : user
                ? "Continue to payment"
                : "Log in to checkout"}
            <span aria-hidden="true">→</span>
          </button>
          <p className="secure-note">
            <span aria-hidden="true">✓</span> Secure checkout · Invoice included
          </p>
        </aside>
      </div>
    </div>
  );
}
