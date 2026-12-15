"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { registerUser, saveTokens } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    password_confirm: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.password_confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await registerUser(form);
      saveTokens(result); // register endpoint returns JWT tokens
      router.push("/");
    } catch (err) {
      setError(
        err.message.includes("fetch")
          ? "Could not reach the backend API. Make sure the Django server is running on port 8000."
          : err.message
      );
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <form className="form-card" onSubmit={handleSubmit}>
          <h1>Create Account</h1>
          {error && <p className="alert alert-error">{error}</p>}
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" name="username" required autoComplete="username" value={form.username} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" value={form.email} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="first_name">First Name</label>
            <input id="first_name" name="first_name" autoComplete="given-name" value={form.first_name} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="last_name">Last Name</label>
            <input id="last_name" name="last_name" autoComplete="family-name" value={form.last_name} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required autoComplete="new-password" value={form.password} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="password_confirm">Confirm Password</label>
            <input id="password_confirm" name="password_confirm" type="password" required autoComplete="new-password" value={form.password_confirm} onChange={handleChange} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: "100%" }}>
            {submitting ? "Creating account…" : "Register"}
          </button>
          <p className="form-alt">Already have an account? <Link href="/login">Login here</Link></p>
        </form>
      </div>
    </section>
  );
}
