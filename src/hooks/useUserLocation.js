import { useState, useCallback } from "react";

// Demo starting point (near Ajni Square, Nagpur), used until the person allows GPS.
export const DEMO_LOCATION = { lat: 21.1267, lng: 79.0765, label: "Ajni, Nagpur", live: false };

export default function useUserLocation() {
  const [location, setLocation] = useState(DEMO_LOCATION);
  const [message, setMessage] = useState("");

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setMessage("Your browser does not support GPS. Showing a demo location.");
      return;
    }
    setMessage("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocation({ lat: p.coords.latitude, lng: p.coords.longitude, label: "Your location", live: true });
        setMessage("");
      },
      () => setMessage("Could not get your location. Showing a demo location in Nagpur.")
    );
  }, []);

  return { location, message, locate };
}
