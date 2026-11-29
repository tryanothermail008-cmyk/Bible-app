import { useEffect, useState } from "react";
let registration;
export function registerOffline() {
  if (!("serviceWorker" in navigator))
    return Promise.reject(
      Error("This browser does not support offline installation."),
    );
  if (!registration)
    registration = navigator.serviceWorker.register("/sw.js").catch((error) => {
      registration = null;
      throw error;
    });
  return registration;
}
export async function offlineRequest(type = "OFFLINE_STATUS") {
  const reg = await registerOffline();
  const worker =
    reg.waiting || navigator.serviceWorker.controller || reg.active;
  if (!worker) return { ready: false, pending: true };
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = setTimeout(
      () => {
        channel.port1.close();
        reject(Error("Offline check timed out. Reconnect and try again."));
      },
      type === "PREPARE_OFFLINE" ? 120000 : 10000,
    );
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      channel.port1.close();
      resolve({ ...event.data, updateWaiting: !!reg.waiting });
    };
    worker.postMessage({ type }, [channel.port2]);
  });
}
export function useConnectivity() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const change = () => setOnline(navigator.onLine);
    window.addEventListener("online", change);
    window.addEventListener("offline", change);
    return () => {
      window.removeEventListener("online", change);
      window.removeEventListener("offline", change);
    };
  }, []);
  return online;
}
