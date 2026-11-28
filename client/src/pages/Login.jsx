import { useState } from "react";
import { Navigate, useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login({ adminOnly = false }) {
  const { login, logout, user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get("redirect") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (adminOnly && user?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const signedInUser = await login(email, password);
      if (adminOnly && !signedInUser.isAdmin) {
        logout();
        setError("This account does not have administrator access.");
        return;
      }
      navigate(adminOnly ? "/admin" : redirect);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container narrow">
      <p className="eyebrow">{adminOnly ? "Store operations" : "Welcome back"}</p>
      <h1>{adminOnly ? "Administrator sign in" : "Log in"}</h1>
      {adminOnly && <p className="admin-login-copy">Sign in with an account that has been granted administrator access.</p>}
      <form onSubmit={handleSubmit} className="auth-form">
        <input
          type="email"
          placeholder="Email"
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn primary big" disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
      {adminOnly ? (
        <p><Link to="/">Return to the store</Link></p>
      ) : (
        <p>New here? <Link to="/signup">Create an account</Link></p>
      )}
    </div>
  );
}
