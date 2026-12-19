import { useState, useEffect } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { Route } from "lucide-react";
import Logo from "./Logo.jsx";
import { userLinks } from "../data/navigation.js";
import { getProfile } from "../services/api.js";

// Phone-first layout from the design: top bar, content, bottom tab bar.
// On a laptop the tab bar moves up into the top bar.
export default function CitizenLayout() {
  const [name, setName] = useState(getProfile().fullName);
  const { pathname } = useLocation();

  // Refresh the name when the profile is saved
  useEffect(() => {
    const refresh = () => setName(getProfile().fullName);
    window.addEventListener("profile-updated", refresh);
    return () => window.removeEventListener("profile-updated", refresh);
  }, []);

  // Start every new page at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const TITLES = {
    "/user/report": "Report Hazard",
    "/user/verify": "Verify Nearby Hazards",
    "/user/map": "Smart Nearby Alerts",
    "/user/my-reports": "My Reports",
    "/user/track": "Track Status",
    "/user/profile": "My Profile",
  };
  const title = TITLES[pathname] || "RoadWatch";
  const bottomLinks = userLinks.filter((l) => l.bottom);

  return (
    <div className="citizen">
      <header className="c-header">
        <div className="c-header-row">
          {pathname === "/user" ? (
            <Logo subtitle="Nagpur Civic" to="/user" />
          ) : (
            <Link to="/user" className="logo">
              <span className="logo-mark"><Route size={18} /></span>
              <span className="c-title">{title}</span>
            </Link>
          )}

          <div className="c-header-right">
            <span className="c-side">Nagpur</span>
            <Link to="/user/profile" className="avatar" aria-label="My profile">{initials}</Link>
          </div>
        </div>
      </header>

      <main className="c-main">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Mobile navigation">
        {bottomLinks.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "active" : "")}>
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
