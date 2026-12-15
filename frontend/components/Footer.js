import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="logo">Shop<span>BD</span></p>
          <p>Full-stack e-commerce demo built with Django REST Framework and Next.js.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link href="/products">All Products</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/checkout">Checkout</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link href="/login">Login</Link>
          <Link href="/register">Register</Link>
          <Link href="/orders">Order History</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} ShopBD — Ostad Final Project by Utsho Roy.</p>
      </div>
    </footer>
  );
}
