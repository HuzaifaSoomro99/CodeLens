import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthVisual } from "./Login";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.post("/auth/register", form);
      setSuccess(response.data.message || "Registration successful!");

      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AuthVisual />

      <div className="auth-panel">
        <div className="auth-card register-card">
          <div className="auth-brand">
            <div className="auth-brand-icon">C</div>
            <h1>CodeLens</h1>
            <p>AI-Powered Code Review Platform</p>
          </div>

          <div className="auth-heading">
            <h2>Create your account</h2>
            <p>Join CodeLens and start your coding journey.</p>
          </div>

          {error && (
            <div className="auth-error">
              <span>!</span>
              {error}
            </div>
          )}

          {success && (
            <div className="auth-success">
              <span>✓</span>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="auth-form-group">
              <label htmlFor="register-name">Full Name</label>
              <input id="register-name" type="text" name="name" placeholder="Enter your full name" value={form.name} onChange={handleChange} autoComplete="name" required />
            </div>

            <div className="auth-form-group">
              <label htmlFor="register-email">Email Address</label>
              <input id="register-email" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} autoComplete="email" required />
            </div>

            <div className="auth-form-group">
              <label htmlFor="register-password">Password</label>
              <input id="register-password" type="password" name="password" placeholder="Create a password" value={form.password} onChange={handleChange} autoComplete="new-password" minLength={8} required />
              <div className="auth-input-hint">Password must be at least 8 characters.</div>
            </div>

            <button type="submit" className="auth-submit-button" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>

          <div className="auth-bottom-note">Secure access to your coding workspace</div>
        </div>
      </div>
    </div>
  );
}

export default Register;