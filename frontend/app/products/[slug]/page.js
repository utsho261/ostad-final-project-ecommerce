"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useCart } from "@/context/CartContext";
import { formatPrice, getProduct } from "@/lib/api";

export default function ProductDetailPage({ params }) {
  const { slug } = params;
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    getProduct(slug).then(({ product }) => {
      setProduct(product);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return <p className="container section muted">Loading product…</p>;
  }

  if (!product) {
    return (
      <div className="container section empty">
        <h1>Product not found</h1>
        <p>This product may have been removed.</p>
        <Link href="/products" className="btn btn-primary">Back to Products</Link>
      </div>
    );
  }

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <section className="section">
      <div className="container detail">
        <div>
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} width={800} height={600} priority />
          ) : (
            <span className="image-placeholder">{product.name}</span>
          )}
        </div>
        <div>
          <p className="card-category">{product.category?.name}</p>
          <h1>{product.name}</h1>
          <p className="price">{formatPrice(product.price)}</p>
          <p className={product.stock > 0 ? "stock-ok" : "stock-out"}>
            {product.stock > 0 ? `In stock (${product.stock} available)` : "Out of stock"}
          </p>
          <p style={{ marginTop: "1rem" }}>{product.description}</p>

          <div className="qty-row">
            <label htmlFor="quantity"><strong>Quantity</strong></label>
            <input
              id="quantity"
              type="number"
              min="1"
              max={product.stock || 1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>

          <button type="button" className="btn btn-primary" onClick={handleAdd} disabled={product.stock === 0}>
            {added ? "Added to Cart ✓" : "Add to Cart"}
          </button>{" "}
          <Link href="/cart" className="btn btn-outline">Go to Cart</Link>
        </div>
      </div>
    </section>
  );
}
