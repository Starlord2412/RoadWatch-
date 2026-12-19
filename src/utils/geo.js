// Distance in metres between two GPS points (haversine formula)
export function distanceMetres(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function formatDistance(m) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

// Reports that have usable coordinates
export function withCoords(reports) {
  return reports
    .map((r) => ({ ...r, lat: Number(r.lat), lng: Number(r.lng) }))
    .filter((r) => Number.isFinite(r.lat) && Number.isFinite(r.lng) && r.lat !== 0);
}

// Adds a "distance" (metres) to each report and sorts nearest first
export function sortByDistance(reports, from) {
  return withCoords(reports)
    .map((r) => ({ ...r, distance: distanceMetres(from.lat, from.lng, r.lat, r.lng) }))
    .sort((a, b) => a.distance - b.distance);
}
