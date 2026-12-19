import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Pencil,
  Save,
  X,
  BadgeCheck,
  ShieldCheck,
  CalendarDays,
  ClipboardList,
  CircleCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader.jsx";
import { getProfile, saveProfile, countSubmitted } from "../../services/api.js";

// The four editable fields, defined once and drawn with .map()
const FIELDS = [
  { name: "fullName", label: "Full name", icon: User, type: "text" },
  { name: "email", label: "Email address", icon: Mail, type: "email" },
  { name: "phone", label: "Mobile number", icon: Phone, type: "tel" },
  { name: "address", label: "Address", icon: MapPin, type: "text" },
];

export default function Profile() {
  const [profile, setProfile] = useState(getProfile());
  const [form, setForm] = useState(getProfile());
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const initials = profile.fullName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validate() {
    const found = {};
    if (form.fullName.trim().length < 2) found.fullName = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(form.phone)) found.phone = "Enter a 10-digit mobile number.";
    if (form.address.trim().length < 5) found.address = "Enter your address.";
    return found;
  }

  function startEditing() {
    setSaved(false);
    setEditing(true);
  }

  function handleCancel() {
    setForm(profile); // throw away unsaved changes
    setErrors({});
    setEditing(false);
  }

  function handleSave(event) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    saveProfile(form);
    setProfile(form);
    setEditing(false);
    setSaved(true);
  }

  return (
    <>
      <PageHeader title="My Profile" subtitle="View and update your personal details." />

      {/* Header card */}
      <section className="card profile-head">
        <span className="profile-avatar">{initials}</span>
        <div className="profile-id">
          <h3>{profile.fullName}</h3>
          <p>{profile.email}</p>
          <span className="verified-badge"><BadgeCheck size={16} /> Verified Citizen</span>
        </div>
        {!editing && (
          <button type="button" className="btn btn-primary btn-sm" onClick={startEditing}>
            <Pencil size={16} /> Edit Profile
          </button>
        )}
      </section>

      {saved && (
        <div className="alert alert-success"><CircleCheck size={18} /> Profile updated successfully.</div>
      )}

      <div className="profile-grid">
        {/* Personal information */}
        <form className="card" onSubmit={handleSave} noValidate>
          <div className="card-head">
            <h3>Personal Information</h3>
            {editing && <span className="pill pill-blue">Editing</span>}
          </div>
          <div className="profile-fields">
            {FIELDS.map(({ name, label, icon: Icon, type }) => (
              <div key={name}>
                <label className="field-label" htmlFor={name}>{label}</label>
                <div className="input-wrap">
                  <Icon size={18} className="input-icon" />
                  <input
                    id={name}
                    name={name}
                    type={type}
                    value={form[name]}
                    onChange={handleChange}
                    disabled={!editing}
                    className={errors[name] ? "input invalid" : "input"}
                  />
                </div>
                {errors[name] && <p className="field-error">{errors[name]}</p>}
              </div>
            ))}
          </div>

          {editing && (
            <div className="form-actions">
              <button type="submit" className="btn btn-primary"><Save size={16} /> Save Changes</button>
              <button type="button" className="btn btn-outline" onClick={handleCancel}><X size={16} /> Cancel</button>
            </div>
          )}
        </form>

        {/* Account information */}
        <section className="card">
          <div className="card-head">
            <h3>Account Information</h3>
          </div>
          <ul className="account-list">
            <li>
              <span><ShieldCheck size={16} /> Account type</span>
              <strong>Citizen</strong>
            </li>
            <li>
              <span><BadgeCheck size={16} /> Verification</span>
              <strong className="ok-text">Verified</strong>
            </li>
            <li>
              <span><CalendarDays size={16} /> Member since</span>
              <strong>Dec 2026</strong>
            </li>
            <li>
              <span><ClipboardList size={16} /> Reports you submitted</span>
              <strong>{countSubmitted()}</strong>
            </li>
          </ul>
          <Link to="/" className="btn btn-outline btn-block" style={{ marginTop: 12 }}>Log out</Link>
          <p className="demo-note" style={{ marginTop: 12 }}>Demo profile, saved in this browser only.</p>
        </section>
      </div>
    </>
  );
}