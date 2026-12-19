import { Link } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import {
  User,
  ShieldCheck,
  Camera,
  MapPin,
  ClipboardList,
  ListOrdered,
  Brain,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

const roles = [
  {
    title: "User / Citizen",
    description: "For residents and drivers who want to report road damage.",
    tag: "Public",
    icon: User,
    button: "Continue as User",
    to: "/login?role=user",
    features: [
      { icon: Camera, text: "Upload road damage photos" },
      { icon: MapPin, text: "Share your GPS location" },
      { icon: ClipboardList, text: "Track your reports" },
    ],
  },
  {
    title: "Admin",
    description: "For municipal engineers who manage repairs and priorities.",
    tag: "Operations",
    icon: ShieldCheck,
    button: "Continue as Admin",
    to: "/login?role=admin",
    features: [
      { icon: ClipboardList, text: "Manage all damage reports" },
      { icon: Brain, text: "Review AI analysis (demo)" },
      { icon: ListOrdered, text: "Smart Repair Priority Queue" },
    ],
  },
];

export default function RoleSelection() {
  return (
    <div className="role-page">
      <header className="auth-header">
        <Logo subtitle="Nagpur Civic" />
        <Link to="/" className="auth-back">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </header>

      <main className="role-main">
        <div className="role-intro">
          <span className="eyebrow">Portal access</span>
          <h1>Welcome to RoadWatch</h1>
          <p>Choose how you want to use the platform.</p>
        </div>

        <div className="role-grid">
          {roles.map((role) => {
            const RoleIcon = role.icon;
            return (
              <article className="role-card" key={role.title}>
                <div>
                  <div className="role-card-top">
                    <span className="role-icon"><RoleIcon size={28} /></span>
                    <span className="pill pill-blue">{role.tag}</span>
                  </div>
                  <h2>{role.title}</h2>
                  <p className="role-desc">{role.description}</p>

                  <ul className="role-features">
                    {role.features.map((f) => {
                      const FeatureIcon = f.icon;
                      return (
                        <li key={f.text}>
                          <FeatureIcon size={18} /> {f.text}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <Link to={role.to} className="btn btn-primary">
                  {role.button} <ArrowRight size={18} />
                </Link>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}