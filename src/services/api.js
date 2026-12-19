import { sampleReports } from "../data/sampleReports.js";

// LocalStorage keeps data in the browser, even after the tab is closed.
// Later these functions will call a real backend and no page needs to change.
const REPORTS_KEY = "roadwatch_reports";
const PROFILE_KEY = "roadwatch_profile";
const OVERRIDE_KEY = "roadwatch_admin_status_overrides";
const CONFIRM_KEY = "roadwatch_my_confirmations";
const VERIFIED_KEY = "roadwatch_verified";
const SETTINGS_KEY = "roadwatch_settings";

// Pages listen for this event so they refresh when data changes anywhere.
export const DATA_EVENT = "roadwatch-data";
function announce() {
  window.dispatchEvent(new Event(DATA_EVENT));
}

function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: ignore, the demo keeps working without saving
  }
  announce();
}

/* ---------------- Reports ---------------- */

// Reports you submitted come first, then the demo sample data.
// Admin status changes, citizen confirmations and official verification are merged in.
export function getAllReports() {
  const overrides = readJson(OVERRIDE_KEY, {});
  const mine = readJson(CONFIRM_KEY, {});
  const verified = readJson(VERIFIED_KEY, {});
  return [...readJson(REPORTS_KEY, []), ...sampleReports].map((r) => ({
    ...r,
    status: overrides[r.id] || r.status || "Pending",
    confirmations: (r.confirmations || 0) + (mine[r.id] ? 1 : 0),
    iConfirmed: Boolean(mine[r.id]),
    verified: Boolean(verified[r.id]),
  }));
}

// Older pages still call this name
export const getMyReports = getAllReports;

export function addReport(report) {
  writeJson(REPORTS_KEY, [report, ...readJson(REPORTS_KEY, [])]);
}

// Next report number, for example RW-NGP-4083
export function nextReportId() {
  const numbers = [...readJson(REPORTS_KEY, []), ...sampleReports].map((r) => Number(String(r.id).split("-").pop()) || 0);
  return "RW-NGP-" + (Math.max(4000, ...numbers) + 1);
}

// Used by Track Status. Ignores capital letters and extra spaces.
export function findReportById(id) {
  const clean = id.trim().toUpperCase();
  return getAllReports().find((r) => r.id.toUpperCase() === clean) || null;
}

// How many reports YOU submitted (not the demo ones)
export function countSubmitted() {
  return readJson(REPORTS_KEY, []).length;
}

/* ---------------- Admin actions ---------------- */

export function setReportStatus(id, status) {
  writeJson(OVERRIDE_KEY, { ...readJson(OVERRIDE_KEY, {}), [id]: status });
}

export function approveVerification(id) {
  writeJson(VERIFIED_KEY, { ...readJson(VERIFIED_KEY, {}), [id]: true });
}

/* ---------------- Citizen actions ---------------- */

// "I also see this hazard". One confirmation per report in this browser.
export function confirmHazard(id) {
  const mine = readJson(CONFIRM_KEY, {});
  if (mine[id]) return;
  writeJson(CONFIRM_KEY, { ...mine, [id]: true });
}

/* ---------------- Settings (Authority Settings page) ---------------- */

export const defaultSettings = {
  weights: { severity: 50, traffic: 35, confirmations: 15 },
  zone: "Zone 4 — Dhantoli / Ajni",
  confidenceThreshold: 75,
  duplicateRadius: true,
};

export function getSettings() {
  const saved = readJson(SETTINGS_KEY, {});
  return { ...defaultSettings, ...saved, weights: { ...defaultSettings.weights, ...(saved.weights || {}) } };
}

export function saveSettings(settings) {
  writeJson(SETTINGS_KEY, settings);
}

/* ---------------- Profile ---------------- */

const defaultProfile = {
  fullName: "Rahul Sharma",
  email: "rahul.sharma@example.com",
  phone: "9876543210",
  address: "Dhantoli, Nagpur, Maharashtra",
};

export function getProfile() {
  try {
    return { ...defaultProfile, ...JSON.parse(localStorage.getItem(PROFILE_KEY)) };
  } catch {
    return defaultProfile;
  }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  // Tell the rest of the app that the profile changed
  window.dispatchEvent(new Event("profile-updated"));
}
