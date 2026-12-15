"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/api";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="card">
      <Link href={`/products/${product.slug}`} className="card-image">
        {product.image_url ? (
          <Image src={product.image_url} alt={product.name} width={800} height={600} />
        ) : (
          <span className="image-placeholder">{product.name}</span>
        )}
      </Link>
      <div className="card-body">
        <p className="card-category">{product.category?.name}</p>
        <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
        <p className="card-desc">{product.description}</p>
        <div className="card-footer">
          <span className="price">{formatPrice(product.price)}</span>
          <button
            type="button"
            className="btn btn-primary btn-small"
            onClick={handleAdd}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? "Out of Stock" : added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
