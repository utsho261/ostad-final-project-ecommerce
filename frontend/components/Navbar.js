"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCart } from "@/context/CartContext";
import { clearTokens, getToken } from "@/lib/api";

export default function Navbar() {
  const { count } = useCart();
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const sync = () => setLoggedIn(Boolean(getToken()));
    sync();
    window.addEventListener("auth-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const logout = () => {
    clearTokens();
    router.push("/");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="logo">Shop<span>BD</span></Link>
        <nav className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/orders">My Orders</Link>
          <Link href="/cart" className="cart-link">
            Cart{count > 0 && <span className="cart-badge">{count}</span>}
          </Link>
          {loggedIn ? (
            <button type="button" className="btn btn-outline btn-small" onClick={logout}>Logout</button>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register" className="btn btn-primary btn-small">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
