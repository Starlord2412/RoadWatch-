import { useState, useEffect } from "react";
import { NavLink, Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, Bell, CalendarDays, LogOut, X } from "lucide-react";
import Logo from "./Logo.jsx";
import { adminLinks } from "../data/navigation.js";
import useReports from "../hooks/useReports.js";
import { isHighPriority } from "../utils/reportHelpers.js";
import { getSettings } from "../services/api.js";

const SHORT_DATE = { month: "short", day: "numeric" };

// "Nov 19 – Dec 19, 2026": the last 30 days up to today
function lastThirtyDays() {
  const end = new Date();
  const start = new Date(end.getTime() - 29 * 864e5);
  return `${start.toLocaleDateString("en-US", SHORT_DATE)} – ${end.toLocaleDateString("en-US", { ...SHORT_DATE, year: "numeric" })}`;
}

// Authority console layout: dark blue sidebar + white top header
export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const reports = useReports();

  const highCount = reports.filter(isHighPriority).length;
  const zone = getSettings().zone.split("—")[0].trim();
  const zonePlace = (getSettings().zone.split("—")[1] || "").split("/")[0].trim();
  const current = adminLinks.find((l) => (l.end ? pathname === l.to : pathname.startsWith(l.to)));

  // Close the phone menu and scroll to the top on every page change
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  function handleSearch(event) {
    event.preventDefault();
    navigate(`/admin/reports?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="admin">
      {open && <div className="sidebar-backdrop" onClick={() => setOpen(false)}></div>}

      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="sidebar-head">
          <Logo subtitle="Authority Console" to="/admin" light />
          <button type="button" className="sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Authority sidebar">
          {adminLinks.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "side-link active" : "side-link")}>
              <span className="side-link-label"><Icon size={18} /> {label}</span>
              {badge && highCount > 0 && <span className="count-badge">{highCount}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-user">
            <img src="/images/authority.jpg" alt="" className="avatar avatar-photo" />
            <div>
              <strong>Er. Rajesh Deshmukh</strong>
              <small>NMC Road Engineering</small>
            </div>
          </div>
          <Link to="/" className="side-link"><span className="side-link-label"><LogOut size={18} /> Log out</span></Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="a-header">
          <div className="a-header-left">
            <button type="button" className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <h1>{current ? current.title : "RoadWatch"}</h1>
          </div>

          <div className="a-header-right">
            <form className="search-box" onSubmit={handleSearch} role="search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search Nagpur road or ID..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search reports"
              />
            </form>
            <span className="date-chip"><CalendarDays size={15} /> <span className="mono">{lastThirtyDays()}</span></span>
            <Link to="/admin/priority" className="icon-btn bell" aria-label={`${highCount} high priority hazards`}>
              <Bell size={18} />
              {highCount > 0 && <span className="bell-count">{highCount}</span>}
            </Link>
            <span className="zone-chip">
              <img src="/images/authority.jpg" alt="" className="avatar avatar-photo small" />
              {zone}{zonePlace ? `: ${zonePlace}` : ""}
            </span>
          </div>
        </header>

        <main className="a-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
