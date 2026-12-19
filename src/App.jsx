import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/common/Landing.jsx";
import RoleSelection from "./pages/common/RoleSelection.jsx";
import Login from "./pages/common/Login.jsx";
import Register from "./pages/common/Register.jsx";
import CitizenLayout from "./components/CitizenLayout.jsx";
import AdminLayout from "./components/AdminLayout.jsx";

import UserDashboard from "./pages/user/UserDashboard.jsx";
import ReportDamage from "./pages/user/ReportDamage.jsx";
import MyReports from "./pages/user/MyReports.jsx";
import Verify from "./pages/user/Verify.jsx";
import HazardMap from "./pages/user/HazardMap.jsx";
import TrackStatus from "./pages/user/TrackStatus.jsx";
import Profile from "./pages/user/Profile.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminHazardMap from "./pages/admin/AdminHazardMap.jsx";
import AllReports from "./pages/admin/AllReports.jsx";
import PriorityQueue from "./pages/admin/PriorityQueue.jsx";
import CommunityVerification from "./pages/admin/CommunityVerification.jsx";
import ManageStatus from "./pages/admin/ManageStatus.jsx";
import Analytics from "./pages/admin/Analytics.jsx";
import Settings from "./pages/admin/Settings.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/role" element={<RoleSelection />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Citizen portal */}
      <Route path="/user" element={<CitizenLayout />}>
        <Route index element={<UserDashboard />} />
        <Route path="report" element={<ReportDamage />} />
        <Route path="verify" element={<Verify />} />
        <Route path="map" element={<HazardMap />} />
        <Route path="my-reports" element={<MyReports />} />
        <Route path="track" element={<TrackStatus />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Authority console */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="map" element={<AdminHazardMap />} />
        <Route path="reports" element={<AllReports />} />
        <Route path="priority" element={<PriorityQueue />} />
        <Route path="verification" element={<CommunityVerification />} />
        <Route path="status" element={<ManageStatus />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
