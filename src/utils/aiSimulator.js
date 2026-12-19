// DEMO (SIMULATED) AI. This does NOT look at the image.
// It turns the file name and size into a number, then picks a result from that number.
// The same photo always gives the same result.
// Later, this file will be replaced by a call to a real detection model.

export const DEFECT_TYPES = [
  "Pothole",
  "Longitudinal Crack",
  "Alligator / Transverse Crack",
  "Surface Deterioration",
];

const SEVERITIES = ["Low", "Medium", "High"];

const EXPLANATIONS = {
  "Pothole": "Demo result: a bowl-shaped hole in the road surface, which can damage tyres and cause loss of control.",
  "Longitudinal Crack": "Demo result: a crack running along the direction of travel, which lets water into the road layers.",
  "Alligator / Transverse Crack": "Demo result: a network of connected cracks, a sign of structural fatigue in the road.",
  "Surface Deterioration": "Demo result: general wearing or loose material on the road surface.",
};

export function analyseImage(file) {
  // Add up the character codes of the file name, plus its size
  let seed = file.size;
  for (let i = 0; i < file.name.length; i++) seed += file.name.charCodeAt(i);

  const defectType = DEFECT_TYPES[seed % DEFECT_TYPES.length];
  const severity = SEVERITIES[(seed >> 2) % SEVERITIES.length];
  const confidence = 78 + (seed % 19); // 78 to 96

  // Made-up size and depth, only so the screen matches the design.
  const width = 30 + (seed % 45);          // 30 to 74 cm
  const length = 24 + ((seed >> 3) % 40);  // 24 to 63 cm
  const depthLow = 3 + (seed % 6);         // 3 to 8 cm
  const sizeText = `${width} × ${length} cm`;
  const depthText = defectType === "Pothole" ? `~${depthLow}–${depthLow + 3} cm` : "Not applicable";

  return {
    defectType,
    severity,
    confidence,
    explanation: EXPLANATIONS[defectType],
    sizeText,
    depthText,
    simulated: true,
  };
}
