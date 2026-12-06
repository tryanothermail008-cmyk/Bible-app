import { useEffect } from "react";
import { registerOffline } from "./offline";

// Background setup only. No connectivity labels or status controls are rendered.
export default function OfflineStatus() {
  useEffect(() => {
    registerOffline().catch(() => {
      // Offline support may be unavailable in restricted browser contexts.
      // Keep the online reader usable without rendering a status banner.
    });
  }, []);
  return null;
}
