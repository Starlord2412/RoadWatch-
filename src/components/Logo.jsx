import { Link } from "react-router-dom";
import { Route } from "lucide-react";

// Logo mark + name. "light" is for the dark blue admin sidebar.
export default function Logo({ subtitle, to = "/", light = false }) {
  return (
    <Link to={to} className={light ? "logo logo-light" : "logo"}>
      <span className="logo-mark"><Route size={18} /></span>
      <span className="logo-text">
        <strong>RoadWatch</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </Link>
  );
}
