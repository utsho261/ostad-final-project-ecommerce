"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { formatPrice, getOrders, getToken } from "@/lib/api";

function OrdersContent() {
  const searchParams = useSearchParams();
  const justPlaced = searchParams.get("placed") === "1";
  const [orders, setOrders] = useState([]);
  const [state, setState] = useState("loading"); // loading | guest | error | ready
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      setState("guest");
      return;
    }
    getOrders()
      .then((data) => {
        setOrders(data);
        setState("ready");
      })
      .catch((err) => {
        setError(
          err.message.includes("fetch")
            ? "Could not reach the backend API. Make sure the Django server is running on port 8000."
            : err.message
        );
        setState("error");
      });
  }, []);

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">My Orders</h1>
        {justPlaced && state === "ready" && (
          <p className="alert alert-success">Order placed successfully. Thank you for shopping with ShopBD!</p>
        )}

        {state === "loading" && <p className="muted">Loading your orders…</p>}

        {state === "guest" && (
          <div className="empty">
            <p>Please log in to see your order history.</p>
            <Link href="/login" className="btn btn-primary">Login</Link>
          </div>
        )}

        {state === "error" && <p className="alert alert-error">{error}</p>}

        {state === "ready" && orders.length === 0 && (
          <div className="empty">
            <p>You have not placed any orders yet.</p>
            <Link href="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        )}

        {state === "ready" &&
          orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-head">
                <div>
                  <strong>Order #{order.id}</strong>{" "}
                  <span className="muted">· {new Date(order.created_at).toLocaleString()}</span>
                </div>
                <span className={`badge ${order.status}`}>{order.status}</span>
              </div>
              <div className="table-wrap" style={{ border: "none" }}>
                <table>
                  <thead>
                    <tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.product_name}</td>
                        <td>{formatPrice(item.price)}</td>
                        <td>{item.quantity}</td>
                        <td>{formatPrice(item.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>{formatPrice(order.total_amount)}</span>
              </div>
              <p className="muted">
                Deliver to: {order.shipping_address}, {order.city} · {order.phone}
                {order.payment && (
                  <>
                    {" "}· Payment: {order.payment.method === "cod" ? "Cash on Delivery" : "Online (simulated)"}{" "}
                    <span className={`badge ${order.payment.status}`}>{order.payment.status}</span>{" "}
                    ({order.payment.transaction_id})
                  </>
                )}
              </p>
            </article>
          ))}
      </div>
    </section>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<p className="container section muted">Loading your orders…</p>}>
      <OrdersContent />
    </Suspense>
  );
}
