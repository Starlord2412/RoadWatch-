import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowLeft, CircleCheck } from "lucide-react";
import Logo from "../../components/Logo.jsx";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Read ?role=admin from the address. Anything else means "user".
  const role = searchParams.get("role") === "admin" ? "admin" : "user";
  const justRegistered = searchParams.get("registered") === "1";

  // State = the page's memory
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  // Check the form and return a list of problems (empty list = all good)
  function validate() {
    const found = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) found.email = "Enter a valid email address.";
    if (password.length < 6) found.password = "Password must be at least 6 characters.";
    return found;
  }

  function handleSubmit(event) {
    event.preventDefault(); // stops the browser from reloading the page
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) {
      navigate(role === "admin" ? "/admin" : "/user");
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Logo subtitle="Nagpur Civic" />
        <Link to="/role" className="auth-back"><ArrowLeft size={16} /> Change role</Link>
      </header>

      <main className="auth-main">
        <form className="auth-card" onSubmit={handleSubmit} noValidate>
          <span className="auth-badge">{role === "admin" ? "Admin portal" : "Citizen portal"}</span>
          <h1>{role === "admin" ? "Admin Login" : "User Login"}</h1>
          <p className="auth-sub">Sign in to continue to RoadWatch.</p>

          {justRegistered && (
            <div className="alert alert-success"><CircleCheck size={18} /> Account created. Please sign in.</div>
          )}

          <label className="field-label" htmlFor="email">Email</label>
          <div className="input-wrap">
            <Mail size={18} className="input-icon" />
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={errors.email ? "input invalid" : "input"}
            />
          </div>
          {errors.email && <p className="field-error">{errors.email}</p>}

          <label className="field-label" htmlFor="password">Password</label>
          <div className="input-wrap">
            <Lock size={18} className="input-icon" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={errors.password ? "input invalid" : "input"}
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Show or hide password"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}

          <button type="submit" className="btn btn-primary btn-block">Sign In</button>

          {role === "user" && (
            <p className="auth-switch">
              New here? <Link to="/register">Create an account</Link>
            </p>
          )}
          <p className="auth-note">Demo login: no real password check yet.</p>
        </form>
      </main>
    </div>
  );
}