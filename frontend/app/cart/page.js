"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/api";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="container section empty">
        <h1>Your cart is empty</h1>
        <p>Add some products to get started.</p>
        <Link href="/products" className="btn btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Shopping Cart</h1>
        <div className="two-col">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                        {item.image_url && (
                          <Image src={item.image_url} alt={item.name} width={64} height={48} />
                        )}
                        <Link href={`/products/${item.slug}`}>{item.name}</Link>
                      </div>
                    </td>
                    <td>{formatPrice(item.price)}</td>
                    <td>
                      <button type="button" className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity">−</button>{" "}
                      <strong>{item.quantity}</strong>{" "}
                      <button type="button" className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity">+</button>
                    </td>
                    <td>{formatPrice(item.price * item.quantity)}</td>
                    <td>
                      <button type="button" className="remove-btn" onClick={() => removeItem(item.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="summary">
            <h2 style={{ marginBottom: "0.8rem" }}>Order Summary</h2>
            <div className="summary-row"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
            <div className="summary-row"><span>Delivery</span><span>Free</span></div>
            <div className="summary-row total"><span>Total</span><span>{formatPrice(total)}</span></div>
            <Link href="/checkout" className="btn btn-primary" style={{ display: "block", textAlign: "center", marginTop: "1rem" }}>
              Proceed to Checkout
            </Link>
            <button type="button" className="remove-btn" style={{ marginTop: "0.9rem" }} onClick={clearCart}>
              Clear cart
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
