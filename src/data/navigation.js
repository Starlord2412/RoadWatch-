import {
  LayoutDashboard,
  Camera,
  ClipboardList,
  Map as MapIcon,
  Activity,
  User,
  ShieldCheck,
  Home,
  TableProperties,
  TriangleAlert,
  Users,
  Settings,
  Wrench,
  TrendingUp,
} from "lucide-react";

// Citizen portal. "bottom: true" links are the 4 tabs on the phone bottom bar.
// "end: true" means highlight the link only on the exact page.
export const userLinks = [
  { to: "/user", label: "Home", icon: Home, end: true, bottom: true },
  { to: "/user/report", label: "Report", icon: Camera, bottom: true },
  { to: "/user/verify", label: "Verify", icon: ShieldCheck, bottom: true },
  { to: "/user/map", label: "Map", icon: MapIcon, bottom: true },
  { to: "/user/my-reports", label: "My Reports", icon: ClipboardList },
  { to: "/user/track", label: "Track", icon: Activity },
  { to: "/user/profile", label: "Profile", icon: User },
];

// Authority console. "section" groups links in the sidebar.
export const adminLinks = [
  { to: "/admin", label: "Overview", title: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/map", label: "Hazard Map", title: "Geospatial Hazard Map", icon: MapIcon },
  { to: "/admin/reports", label: "All Reports", title: "All Hazard Reports", icon: TableProperties },
  { to: "/admin/priority", label: "High Priority Hazards", title: "High Priority Hazards", icon: TriangleAlert, badge: true },
  { to: "/admin/verification", label: "Community Verification", title: "Community Verification", icon: Users },
  { to: "/admin/status", label: "Manage Status", title: "Manage Report Status", icon: Wrench },
  { to: "/admin/analytics", label: "Analytics", title: "Analytics", icon: TrendingUp },
  { to: "/admin/settings", label: "Settings", title: "Authority Settings", icon: Settings },
];

