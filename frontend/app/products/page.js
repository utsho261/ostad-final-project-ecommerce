"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/api";

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(({ categories }) => setCategories(categories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(async () => {
      const result = await getProducts({ search, category });
      setProducts(result.products);
      setOffline(result.offline);
      setLoading(false);
    }, 300); // small debounce while typing
    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Products</h1>

        <div className="filters">
          <input
            type="search"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search products"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="chip-row">
          <button type="button" className={`chip ${category === "" ? "active" : ""}`} onClick={() => setCategory("")}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={`chip ${category === c.slug ? "active" : ""}`}
              onClick={() => setCategory(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {offline && (
          <p className="alert alert-info">
            Backend API is offline — showing sample catalogue data. Start the Django server for live data.
          </p>
        )}

        {loading ? (
          <p className="muted">Loading products…</p>
        ) : products.length === 0 ? (
          <div className="empty">
            <p>No products match your search.</p>
          </div>
        ) : (
          <div className="grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="container section muted">Loading products…</p>}>
      <ProductsContent />
    </Suspense>
  );
}
