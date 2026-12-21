# RoadWatch

A road-hazard reporting web app for Nagpur. Citizens photograph potholes and cracks, the app (demo) analyses the damage and gives it an urgency score, and municipal engineers review, prioritise and dispatch repairs from an authority console.

> **Demo project.** There is no backend. Data is stored in the browser's LocalStorage, the AI analysis is simulated, and login accepts any email and password.

## Tech stack

- React 19 + Vite 6
- React Router 7
- Leaflet + react-leaflet (maps, CARTO light tiles)
- Recharts (admin analytics)
- lucide-react (icons)
- Plain CSS design system in `src/index.css` (tokens from the Stitch designs: Albert Sans, Lato, Spline Sans Mono)

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
```

Requires Node.js 18 or newer. The map needs an internet connection to load tiles.

## Logging in (demo)

1. Open the app and tap **Get Started**.
2. Choose **Citizen** or **Admin**.
3. Enter any valid-looking email (for example `rahul.sharma@example.com`) and a password of at least 6 characters.

Direct links: `/login?role=user` and `/login?role=admin`.

## What's in the app

### Citizen portal (`/user`)

Mobile-app layout at every screen size: top bar plus a bottom tab bar (Home, Report, Verify, Map).

| Route | Screen |
| --- | --- |
| `/user` | Home: stats, quick links, recent reports |
| `/user/report` | Report a hazard: photo, map pin or GPS, traffic level, then AI analysis, then success |
| `/user/verify` | Confirm nearby hazards ("I Also See This Hazard"), duplicate-match warning |
| `/user/map` | Smart Nearby Alerts: radius (500 m / 1 km / 2 km), alert banner, optional voice warning |
| `/user/my-reports` | Search and filter your reports |
| `/user/track?id=RW-NGP-4082` | Track a report by ID with a progress timeline |
| `/user/profile` | View and edit profile, log out |

### Authority console (`/admin`)

| Route | Screen |
| --- | --- |
| `/admin` | Overview: KPIs and recent reports |
| `/admin/map` | Hazard map with layer toggles and an incident inspector |
| `/admin/reports` | All reports: search, filters, CSV export |
| `/admin/priority` | High-priority hazards (score 80 or more) with SLA and "Dispatch Repair Crew" |
| `/admin/verification` | Community verification: sign off hazards with many citizen confirmations |
| `/admin/status` | Change the status of any report |
| `/admin/analytics` | Charts: reports per day, severity, status, top categories |
| `/admin/settings` | Urgency score weights, zone, AI confidence threshold, duplicate radius |

Status changes made by an admin show up on the citizen Track page, and citizen confirmations show up in admin.

## Urgency score

```
score = wS x severityPoints + wT x trafficPoints + wC x confirmationPoints + defectBonus
```

- Severity and traffic: Low = 30, Medium = 60, High = 90
- Confirmation points: 5 per citizen confirmation, up to 100
- Defect bonus: Pothole +8, Alligator crack +5, Longitudinal crack +2, Surface deterioration 0
- Default weights: severity 50%, traffic 35%, confirmations 15% (editable in Settings, must total 100%)
- Result is rounded and capped at 100. Weights apply to reports submitted after saving.

Defined in `src/utils/hazardScore.js`.

## Project structure

```
public/images/        Sample photos used by the demo data
src/
  App.jsx             All routes
  index.css           Design tokens and every component style
  components/         Layouts (Citizen, Admin), badges, modal, map location picker
  data/               navigation.js (menus), sampleReports.js (Nagpur demo data)
  hooks/              useReports (live data), useUserLocation (GPS)
  pages/
    common/           Landing, RoleSelection, Login, Register
    user/             Citizen screens
    admin/            Authority screens
  services/api.js     Data layer (LocalStorage today, backend later)
  utils/              aiSimulator, hazardScore, geo (distances), reportHelpers
```

## Where data lives

All data goes through `src/services/api.js`. In the browser it uses these LocalStorage keys:

`roadwatch_reports`, `roadwatch_profile`, `roadwatch_admin_status_overrides`, `roadwatch_my_confirmations`, `roadwatch_verified`, `roadwatch_settings`

To reset the demo, clear the site's LocalStorage in your browser's developer tools.

To connect a real backend later, replace the functions in `api.js` with API calls. The pages use these functions and should not need to change.

## Demo limitations

- **AI analysis is simulated.** `src/utils/aiSimulator.js` does not look at the image. It derives a result from the file name and size. The size and depth numbers are made up. Replace this file with a real detection model call.
- **No authentication.** Any email and password works.
- **Sample data** has approximate Nagpur coordinates. Zone boxes on the admin map are illustrative, not official ward boundaries.
- **Photos** of your own reports are stored as small thumbnails in LocalStorage, which has a size limit of a few MB.
- **Voice alerts** use the browser's speech synthesis and are off by default.

## Design source

The UI follows the Stitch export `stitch_roadwatch_hazard_reporting_system`: citizen screens are mobile-first, and admin screens are desktop-first with a navy sidebar.