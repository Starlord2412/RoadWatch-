import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, Phone, ArrowLeft } from "lucide-react";
import Logo from "../../components/Logo.jsx";

export default function Register() {
  const navigate = useNavigate();

  // One object holds all the form values
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  // Update just the field that changed, keep the others
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validate() {
    const found = {};
    if (form.fullName.trim().length < 2) found.fullName = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(form.phone)) found.phone = "Enter a 10-digit mobile number.";
    if (form.password.length < 6) found.password = "Password must be at least 6 characters.";
    if (form.confirm !== form.password) found.confirm = "Passwords do not match.";
    return found;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) {
      navigate("/login?role=user&registered=1");
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Logo subtitle="Nagpur Civic" />
        <Link to="/login?role=user" className="auth-back"><ArrowLeft size={16} /> Back to login</Link>
      </header>

      <main className="auth-main">
        <form className="auth-card" onSubmit={handleSubmit} noValidate>
          <span className="auth-badge">Citizen portal</span>
          <h1>Create Account</h1>
          <p className="auth-sub">Register to report road damage in your area.</p>

          <label className="field-label" htmlFor="fullName">Full name</label>
          <div className="input-wrap">
            <User size={18} className="input-icon" />
            <input id="fullName" name="fullName" placeholder="Your name" value={form.fullName}
              onChange={handleChange} className={errors.fullName ? "input invalid" : "input"} />
          </div>
          {errors.fullName && <p className="field-error">{errors.fullName}</p>}

          <label className="field-label" htmlFor="email">Email</label>
          <div className="input-wrap">
            <Mail size={18} className="input-icon" />
            <input id="email" name="email" type="email" placeholder="you@example.com" value={form.email}
              onChange={handleChange} className={errors.email ? "input invalid" : "input"} />
          </div>
          {errors.email && <p className="field-error">{errors.email}</p>}

          <label className="field-label" htmlFor="phone">Mobile number</label>
          <div className="input-wrap">
            <Phone size={18} className="input-icon" />
            <input id="phone" name="phone" inputMode="numeric" maxLength={10} placeholder="10-digit number"
              value={form.phone} onChange={handleChange} className={errors.phone ? "input invalid" : "input"} />
          </div>
          {errors.phone && <p className="field-error">{errors.phone}</p>}

          <label className="field-label" htmlFor="password">Password</label>
          <div className="input-wrap">
            <Lock size={18} className="input-icon" />
            <input id="password" name="password" type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters" value={form.password} onChange={handleChange}
              className={errors.password ? "input invalid" : "input"} />
            <button type="button" className="input-action" onClick={() => setShowPassword(!showPassword)}
              aria-label="Show or hide password">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}

          <label className="field-label" htmlFor="confirm">Confirm password</label>
          <div className="input-wrap">
            <Lock size={18} className="input-icon" />
            <input id="confirm" name="confirm" type={showPassword ? "text" : "password"}
              placeholder="Repeat your password" value={form.confirm} onChange={handleChange}
              className={errors.confirm ? "input invalid" : "input"} />
          </div>
          {errors.confirm && <p className="field-error">{errors.confirm}</p>}

          <button type="submit" className="btn btn-primary btn-block">Create Account</button>
          <p className="auth-switch">
            Already registered? <Link to="/login?role=user">Sign in</Link>
          </p>
          <p className="auth-note">Demo registration: nothing is saved yet.</p>
        </form>
      </main>
    </div>
  );
}