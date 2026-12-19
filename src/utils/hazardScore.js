// HAZARD URGENCY SCORE (0-100)
//
// Formula (documented, so it can be explained in your viva):
//   score = wS x severityPoints + wT x trafficPoints + wC x confirmationPoints + defectBonus
//
//   wS, wT, wC are the weights set by the authority on the Settings page.
//   Default weights: severity 50%, traffic 35%, citizen confirmations 15%.
//
//   Low = 30 points, Medium = 60 points, High = 90 points
//   confirmationPoints: 5 points per citizen confirmation, up to 100
//   defectBonus: Pothole +8, Alligator Crack +5, Longitudinal Crack +2, Surface Deterioration 0
//
// The result is rounded and never goes above 100.
// A brand-new report has 0 confirmations, so its score can rise as neighbours confirm it.

import { getSettings } from "../services/api.js";

const POINTS = { Low: 30, Medium: 60, High: 90 };

const DEFECT_BONUS = {
  "Pothole": 8,
  "Alligator / Transverse Crack": 5,
  "Longitudinal Crack": 2,
  "Surface Deterioration": 0,
};

export function calculateHazardScore(defectType, severity, traffic, confirmations = 0) {
  const { weights } = getSettings();
  const confirmPoints = Math.min(100, confirmations * 5);
  const raw =
    (weights.severity / 100) * (POINTS[severity] || 0) +
    (weights.traffic / 100) * (POINTS[traffic] || 0) +
    (weights.confirmations / 100) * confirmPoints +
    (DEFECT_BONUS[defectType] || 0);
  return Math.min(100, Math.round(raw));
}
