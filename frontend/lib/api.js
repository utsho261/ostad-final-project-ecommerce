import { sampleCategories, sampleProducts } from "./sampleData";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function formatPrice(value) {
  return `৳${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("access_token");
}

export function saveTokens({ access, refresh }) {
  window.localStorage.setItem("access_token", access);
  if (refresh) window.localStorage.setItem("refresh_token", refresh);
  window.dispatchEvent(new Event("auth-changed"));
}

export function clearTokens() {
  window.localStorage.removeItem("access_token");
  window.localStorage.removeItem("refresh_token");
  window.dispatchEvent(new Event("auth-changed"));
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.detail ||
      Object.entries(data)
        .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(" ") : errors}`)
        .join(" | ") ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

const asList = (data) => (Array.isArray(data) ? data : data.results || []);

/** Product list with search/category/featured filters; falls back to sample data offline. */
export async function getProducts({ search = "", category = "", featured = false } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  if (featured) params.set("featured", "true");
  try {
    const data = await request(`/api/products/?${params.toString()}`);
    return { products: asList(data), offline: false };
  } catch {
    let products = sampleProducts;
    if (category) products = products.filter((p) => p.category.slug === category);
    if (featured) products = products.filter((p) => p.is_featured);
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }
    return { products, offline: true };
  }
}

export async function getProduct(slug) {
  try {
    return { product: await request(`/api/products/${slug}/`), offline: false };
  } catch {
    return { product: sampleProducts.find((p) => p.slug === slug) || null, offline: true };
  }
}

export async function getCategories() {
  try {
    return { categories: asList(await request("/api/categories/")), offline: false };
  } catch {
    return { categories: sampleCategories, offline: true };
  }
}

export const registerUser = (payload) =>
  request("/api/auth/register/", { method: "POST", body: JSON.stringify(payload) });

export const loginUser = (payload) =>
  request("/api/auth/login/", { method: "POST", body: JSON.stringify(payload) });

export const getProfile = () => request("/api/auth/profile/");

export const createOrder = (payload) =>
  request("/api/orders/", { method: "POST", body: JSON.stringify(payload) });

export async function getOrders() {
  return asList(await request("/api/orders/"));
}

export const createPayment = (orderId, method) =>
  request("/api/payments/", { method: "POST", body: JSON.stringify({ order: orderId, method }) });

export const confirmPayment = (paymentId) =>
  request(`/api/payments/${paymentId}/confirm/`, { method: "POST" });
