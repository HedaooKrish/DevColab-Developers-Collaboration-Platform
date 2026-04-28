import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

const RegisterPage = () => {
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: form
      });
      authenticate(response);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-card hero-card">
        <span className="eyebrow">Get Started</span>
        <h1>Build better momentum with shared workspaces and live collaboration.</h1>
        <p className="muted">
          Create your profile, launch a project, invite teammates, and keep delivery visible.
        </p>
      </section>

      <section className="auth-card">
        <h2>Create account</h2>
        <p className="muted">Set up your developer workspace access.</p>

        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              className="input-field"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
          </label>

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
              minLength={6}
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              required
            />
          </label>

          {error ? <p className="error-text">{error}</p> : null}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="muted small-text">
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </section>
    </div>
  );
};

export default RegisterPage;
