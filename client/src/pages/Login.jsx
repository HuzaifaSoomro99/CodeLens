import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AuthVisual() {
  return (
    <aside className="auth-visual">
      <div className="auth-visual-brand">
        <div className="auth-brand-icon">C</div>
        CodeLens
      </div>

      <div>
        <h2>Learn to review code like an engineer.</h2>
        <p>
          Anonymous peer reviews, automated testing and AI feedback in one
          classroom platform.
        </p>
        <ul className="auth-feature-list">
          <li><span>♧</span> Blind peer code reviews</li>
          <li><span>✧</span> AI scoring and follow-up questions</li>
          <li><span>⌘</span> Sandboxed code execution</li>
        </ul>
      </div>

      <div />
    </aside>
  );
}

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = await login(email, password);

    if (result.success) {
      navigate("/");
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-page">
      <AuthVisual />

      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="auth-brand-icon">C</div>
            <h1>CodeLens</h1>
            <p>AI-Powered Code Review Platform</p>
          </div>

          <div className="auth-heading">
            <h2>Welcome back</h2>
            <p>Sign in to continue to your workspace.</p>
          </div>

          {error && (
            <div className="auth-error">
              <span>!</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="auth-form-group">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="auth-submit-button" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account? <Link to="/register">Create account</Link>
          </div>

          <div className="auth-bottom-note">Secure access to your coding workspace</div>
        </div>
      </div>
    </div>
  );
}

export default Login;