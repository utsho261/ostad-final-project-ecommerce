"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/api";

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [productsResult, categoriesResult] = await Promise.all([
        getProducts({ featured: true }),
        getCategories(),
      ]);
      setFeatured(productsResult.products);
      setCategories(categoriesResult.categories);
      setOffline(productsResult.offline);
      setLoading(false);
    })();
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Everything you need, delivered to your door.</h1>
          <p>
            Shop electronics, fashion, home essentials and more — with cash on delivery
            or online payment, anywhere in Bangladesh.
          </p>
          <Link href="/products" className="btn btn-light">Shop All Products</Link>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Browse by Category</h2>
          <div className="chip-row">
            {categories.map((category) => (
              <Link key={category.slug} href={`/products?category=${category.slug}`} className="chip">
                {category.name}
              </Link>
            ))}
          </div>

          <h2 className="section-title">Featured Products</h2>
          {offline && (
            <p className="alert alert-info">
              Backend API is offline — showing sample catalogue data. Start the Django
              server to see live products.
            </p>
          )}
          {loading ? (
            <p className="muted">Loading products…</p>
          ) : (
            <div className="grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
