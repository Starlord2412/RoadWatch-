// Small helpers shared by several pages

export const HIGH_PRIORITY_SCORE = 80;

export function isHighPriority(report) {
  return report.status !== "Resolved" && Number(report.score) >= HIGH_PRIORITY_SCORE;
}

// Hours left on the 48-hour repair target
export function slaHoursLeft(report) {
  if (report.createdAt) {
    const used = (Date.now() - report.createdAt) / 36e5;
    return Math.max(0, Math.round(48 - used));
  }
  return report.slaHoursLeft ?? null;
}

export function toneForScore(score) {
  if (score >= 80) return "high";
  if (score >= 50) return "medium";
  return "low";
}

// Shrinks a photo to a small data URL so it can be saved in LocalStorage
export function makeThumbnail(file, maxSize = 480) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve("");
    };
    img.src = url;
  });
}
