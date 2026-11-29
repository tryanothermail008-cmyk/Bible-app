import { useEffect, useState } from "react";
export function stored(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("abide-" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function useSaved(key, initial) {
  const [value, set] = useState(() => stored(key, initial));
  useEffect(() => {
    try {
      localStorage.setItem("abide-" + key, JSON.stringify(value));
    } catch {
      window.dispatchEvent(new Event("abide-storage-error"));
    }
  }, [key, value]);
  return [value, set];
}
