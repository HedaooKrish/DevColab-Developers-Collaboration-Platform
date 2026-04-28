import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

const LoginPage = () => {
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: form
      });
      authenticate(response);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card hero-card login-hero-card">
        <div className="hero-topline">Developer Collaboration Platform</div>

        <div className="login-hero-copy">
          <p className="hero-kicker">Built for teams that ship, not just plan.</p>
          <h1>
            Move from
            {" "}
            <span className="hero-highlight">idea</span>
            {" "}
            to
            {" "}
            <span className="hero-highlight">release</span>
            {" "}
            without losing the thread.
          </h1>
          <p className="muted hero-description">
            DevColab gives fast-moving developer teams one place for project workspaces,
            assignee-owned tasks, and live project conversation.
          </p>
        </div>

        <div className="hero-feature-band">
          <span>Realtime project chat</span>
          <span>Role-based workspaces</span>
          <span>Task ownership clarity</span>
        </div>

        <div className="hero-insight-grid">
          <article className="hero-insight-card">
            <strong>Assign with confidence</strong>
            <p>Only the assignee can close the loop on their task.</p>
          </article>

          <article className="hero-insight-card">
            <strong>Collaborate in context</strong>
            <p>Keep updates, deadlines, and team communication inside the same workspace.</p>
          </article>
        </div>
      </section>

      <section className="auth-card">
        <h2>Welcome back</h2>
        <p className="muted">Log in to continue into your workspace.</p>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              className="input-field"
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              required
            />
          </label>

          <label>
            Password
            <input
              className="input-field"
              type="password"
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              required
            />
          </label>

          {error ? <p className="error-text">{error}</p> : null}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="muted small-text">
          Need an account? <Link to="/register">Create one</Link>
        </p>
      </section>
    </div>
  );
};

export default LoginPage;
