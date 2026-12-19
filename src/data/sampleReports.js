// DEMO DATA. Nagpur locations with approximate coordinates.
// Later this will come from LocalStorage and then a database.
//
// Extra fields used by the new screens:
//   confidence     AI confidence (%) shown in the admin queue
//   confirmations  how many citizens said "I also see this hazard"
//   duplicates     duplicate submissions merged into this report
//   lastConfirmed  text shown in Community Verification
//   slaHoursLeft   hours left on the 48-hour repair target (demo value)
//   image          photo shown on cards (files live in /public/images)
const POTHOLE = "/images/pothole.jpg";
const CRACK = "/images/crack.jpg";

export const sampleReports = [
  { id: "RW-NGP-4082", type: "Pothole", location: "Wardha Road, Ajni Square", severity: "High", traffic: "High", score: 92, status: "Pending", date: "Dec 15, 2026", updated: "Dec 15, 2026", lat: 21.1264, lng: 79.0762, confidence: 94, confirmations: 18, duplicates: 3, lastConfirmed: "2 hrs ago", slaHoursLeft: 14, image: POTHOLE },
  { id: "RW-NGP-4079", type: "Alligator / Transverse Crack", location: "Sitabuldi Main Road", severity: "High", traffic: "High", score: 86, status: "In Progress", date: "Dec 14, 2026", updated: "Dec 15, 2026", lat: 21.1463, lng: 79.0849, confidence: 92, confirmations: 11, duplicates: 2, lastConfirmed: "4 hrs ago", slaHoursLeft: 22, image: CRACK },
  { id: "RW-NGP-4071", type: "Pothole", location: "Central Avenue, Gandhibagh", severity: "High", traffic: "High", score: 84, status: "Pending", date: "Dec 13, 2026", updated: "Dec 13, 2026", lat: 21.147, lng: 79.105, confidence: 89, confirmations: 9, duplicates: 1, lastConfirmed: "6 hrs ago", slaHoursLeft: 28, image: POTHOLE },
  { id: "RW-NGP-4075", type: "Longitudinal Crack", location: "Hingna T-Point, MIDC", severity: "Medium", traffic: "Medium", score: 68, status: "Under Review", date: "Dec 12, 2026", updated: "Dec 14, 2026", lat: 21.1213, lng: 79.0431, confidence: 81, confirmations: 6, duplicates: 0, lastConfirmed: "1 day ago", image: CRACK },
  { id: "RW-NGP-4068", type: "Surface Deterioration", location: "Shankar Nagar, Dharampeth", severity: "Low", traffic: "Low", score: 34, status: "Pending", date: "Dec 10, 2026", updated: "Dec 10, 2026", lat: 21.1366, lng: 79.0623, confidence: 77, confirmations: 3, duplicates: 0, lastConfirmed: "2 days ago", image: CRACK },
  { id: "RW-NGP-4064", type: "Pothole", location: "Amravati Road, Law College Square", severity: "High", traffic: "High", score: 88, status: "In Progress", date: "Dec 14, 2026", updated: "Dec 16, 2026", lat: 21.1395, lng: 79.0553, confidence: 91, confirmations: 14, duplicates: 2, lastConfirmed: "3 hrs ago", slaHoursLeft: 19, image: POTHOLE },
  { id: "RW-NGP-4061", type: "Longitudinal Crack", location: "Wardha Road, Ramdaspeth", severity: "Medium", traffic: "Medium", score: 62, status: "Pending", date: "Dec 11, 2026", updated: "Dec 11, 2026", lat: 21.1371, lng: 79.0715, confidence: 83, confirmations: 5, duplicates: 0, lastConfirmed: "1 day ago", image: CRACK },
  { id: "RW-NGP-4057", type: "Pothole", location: "Medical Square", severity: "High", traffic: "High", score: 81, status: "Resolved", date: "Dec 08, 2026", updated: "Dec 12, 2026", lat: 21.1252, lng: 79.0962, confidence: 90, confirmations: 12, duplicates: 1, lastConfirmed: "5 days ago", image: POTHOLE },
  { id: "RW-NGP-4052", type: "Surface Deterioration", location: "Manish Nagar Chowk", severity: "Low", traffic: "Low", score: 30, status: "Resolved", date: "Dec 06, 2026", updated: "Dec 09, 2026", lat: 21.0935, lng: 79.0651, confidence: 76, confirmations: 2, duplicates: 0, lastConfirmed: "1 week ago", image: CRACK },
  { id: "RW-NGP-4049", type: "Alligator / Transverse Crack", location: "Kamptee Road, Sadar", severity: "Medium", traffic: "High", score: 70, status: "In Progress", date: "Dec 09, 2026", updated: "Dec 13, 2026", lat: 21.1605, lng: 79.0911, confidence: 85, confirmations: 7, duplicates: 1, lastConfirmed: "2 days ago", image: CRACK },
  { id: "RW-NGP-4044", type: "Pothole", location: "Pratap Nagar Square", severity: "Critical", traffic: "High", score: 95, status: "Pending", date: "Dec 15, 2026", updated: "Dec 15, 2026", lat: 21.1157, lng: 79.0532, confidence: 96, confirmations: 21, duplicates: 4, lastConfirmed: "1 hr ago", slaHoursLeft: 9, image: POTHOLE },
];
