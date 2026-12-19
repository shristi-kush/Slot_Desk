import { useState } from "react";
import { login, register } from "../api.js";

const emptyForm = { name: "", email: "", password: "" };

export default function LoginView({ onSuccess }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function switchMode() {
    setMode((current) => (current === "login" ? "register" : "login"));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data =
        mode === "login"
          ? await login({ email: form.email, password: form.password })
          : await register({
              name: form.name,
              email: form.email,
              password: form.password,
            });
      onSuccess(data);
    } catch (err) {
      setError(err.message || "Could not sign in");
    } finally {
      setSubmitting(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <section>
      <h2 className="section-title">
        {isLogin ? "Sign in" : "Create an account"}
      </h2>
      <p className="section-copy">
        {isLogin
          ? "Use your college email. You can hold one slot for the active drive."
          : "Register once, then book a slot as yourself."}
      </p>

      <div className="panel">
        <form className="form-grid" onSubmit={handleSubmit}>
          {!isLogin && (
            <label>
              Name
              <input
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </label>
          )}
          <label>
            College email
            <input
              required
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              minLength={8}
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={form.password}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, password: e.target.value }))
              }
            />
          </label>
          {error && <p className="inline-error">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? isLogin
                ? "Signing in…"
                : "Creating account…"
              : isLogin
                ? "Sign in"
                : "Create account"}
          </button>
        </form>
      </div>

      <p className="auth-switch">
        {isLogin ? "New here?" : "Already have an account?"}{" "}
        <button type="button" className="link-btn" onClick={switchMode}>
          {isLogin ? "Create an account" : "Sign in"}
        </button>
      </p>
      <p className="item-meta">
        Seeded demo: asha@college.edu / campus123
      </p>
    </section>
  );
}
