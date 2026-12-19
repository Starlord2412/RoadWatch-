import { useEffect, useState } from "react";
import { getAllReports, DATA_EVENT } from "../services/api.js";

// Returns the latest list of reports and refreshes it when anything changes
// (a new report, an admin status change, a confirmation...).
export default function useReports() {
  const [reports, setReports] = useState(() => getAllReports());

  useEffect(() => {
    const refresh = () => setReports(getAllReports());
    window.addEventListener(DATA_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(DATA_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  return reports;
}
