import { ImageOff } from "lucide-react";

// Shows the report photo, or a grey box with an icon if there is none
export default function ReportThumb({ report, className = "" }) {
  const src = report.photo || report.image;
  if (!src) {
    return (
      <div className={`thumb thumb-empty ${className}`} aria-label="No photo">
        <ImageOff size={22} />
      </div>
    );
  }
  return <img className={`thumb ${className}`} src={src} alt={`${report.type} at ${report.location}`} loading="lazy" />;
}
