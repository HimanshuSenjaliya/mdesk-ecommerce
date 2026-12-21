import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storeApi } from '../../api/store.api';
import Alert from '../../components/common/Alert';
import CartRow from '../../components/store/CartRow';
import CouponBox from '../../components/store/CouponBox';
import OrderSummary from '../../components/store/OrderSummary';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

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
  
  const payload = items.map((i) => ({ productId: i.id, qty: i.qty }));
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
      <p className="empty">
        Your cart is empty. <Link to="/">Browse products</Link>
      </p>
    );

  return (
    <div className="cart">
      <h2>Your cart</h2>
      <table>
        <tbody>
          {items.map((item) => (
            <CartRow key={item.id} item={item} />
          ))}
        </tbody>
      </table>
      <CouponBox applied={applied} onApply={applyCoupon} />
      <Alert type={message.type}>{message.text}</Alert>
      <OrderSummary price={price} estimate={subtotal} />
      <div className="totals">
        {!user && (
          <p className="muted">Log in to see tax, apply coupons and pay.</p>
        )}
        <button disabled={busy} onClick={pay}>
          {user ? "Pay now (demo gateway)" : "Log in to pay"}
        </button>
      </div>
    </div>
  );
}
