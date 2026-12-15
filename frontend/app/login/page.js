"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { loginUser, saveTokens } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const tokens = await loginUser(form);
      saveTokens(tokens);
      router.push("/");
    } catch (err) {
      setError(
        err.message.includes("fetch")
          ? "Could not reach the backend API. Make sure the Django server is running on port 8000."
          : "Invalid username or password."
      );
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <form className="form-card" onSubmit={handleSubmit}>
          <h1>Login</h1>
          {error && <p className="alert alert-error">{error}</p>}
          <p className="alert alert-info">Demo account — username: <strong>demo</strong>, password: <strong>demo12345</strong> (after running seed_data)</p>
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" required autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: "100%" }}>
            {submitting ? "Logging in…" : "Login"}
          </button>
          <p className="form-alt">No account yet? <Link href="/register">Register here</Link></p>
        </form>
      </div>
    </section>
  );
}
