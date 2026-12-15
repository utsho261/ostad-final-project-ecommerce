"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCart } from "@/context/CartContext";
import { confirmPayment, createOrder, createPayment, formatPrice, getToken } from "@/lib/api";

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ shipping_address: "", city: "", phone: "" });
  const [method, setMethod] = useState("cod");
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => setLoggedIn(Boolean(getToken())), []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const order = await createOrder({
        ...form,
        items: items.map((item) => ({ product_id: item.id, quantity: item.quantity })),
      });
      const payment = await createPayment(order.id, method);
      if (method === "online") {
        // Simulated gateway confirmation — no real money moves in this demo.
        await confirmPayment(payment.id);
      }
      clearCart();
      router.push("/orders?placed=1");
    } catch (err) {
      setError(
        err.message.includes("fetch") || err.message.includes("Network")
          ? "Could not reach the backend API. Make sure the Django server is running on port 8000."
          : err.message
      );
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container section empty">
        <h1>Nothing to check out</h1>
        <p>Your cart is empty.</p>
        <Link href="/products" className="btn btn-primary">Browse Products</Link>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="container section empty">
        <h1>Please log in to check out</h1>
        <p>Orders are saved to your account so you can track them later.</p>
        <Link href="/login" className="btn btn-primary">Login</Link>{" "}
        <Link href="/register" className="btn btn-outline">Create Account</Link>
      </div>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Checkout</h1>
        <div className="two-col">
          <form className="form-card wide" onSubmit={handleSubmit}>
            <h2>Delivery Details</h2>
            {error && <p className="alert alert-error">{error}</p>}
            <div className="field">
              <label htmlFor="shipping_address">Shipping Address</label>
              <textarea id="shipping_address" name="shipping_address" rows="3" required value={form.shipping_address} onChange={handleChange} placeholder="House, road, area…" />
            </div>
            <div className="field">
              <label htmlFor="city">City</label>
              <input id="city" name="city" required value={form.city} onChange={handleChange} placeholder="Dhaka" />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" type="tel" required value={form.phone} onChange={handleChange} placeholder="01XXXXXXXXX" />
            </div>
            <div className="field">
              <label>Payment Method</label>
              <div className="radio-row">
                <label>
                  <input type="radio" name="method" value="cod" checked={method === "cod"} onChange={() => setMethod("cod")} />
                  Cash on Delivery
                </label>
                <label>
                  <input type="radio" name="method" value="online" checked={method === "online"} onChange={() => setMethod("online")} />
                  Online Payment (simulated)
                </label>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={placing} style={{ width: "100%" }}>
              {placing ? "Placing order…" : `Place Order — ${formatPrice(total)}`}
            </button>
          </form>

          <aside className="summary">
            <h2 style={{ marginBottom: "0.8rem" }}>Your Items</h2>
            {items.map((item) => (
              <div className="summary-row" key={item.id}>
                <span>{item.name} × {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="summary-row total"><span>Total</span><span>{formatPrice(total)}</span></div>
          </aside>
        </div>
      </div>
    </section>
  );
}
