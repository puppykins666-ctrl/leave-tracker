import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";

const pattern = /\/assets\/index-[\w-]+\.js/;

export default function UpdateBanner() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD || Capacitor.isNativePlatform()) return;
    const current = document.querySelector('script[src*="/assets/index-"]')?.getAttribute("src");

    async function check() {
      if (document.hidden || !current) return;
      try {
        const res = await fetch("/", { cache: "no-store" });
        const latest = res.ok && (await res.text()).match(pattern)?.[0];
        if (latest && latest !== current) setReady(true);
      } catch {
        /* offline: try again later */
      }
    }

    const timer = setInterval(check, 5 * 60 * 1000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  if (!ready) return null;

  return (
    <div className="preview toast">
      A new version is ready.{" "}
      <button className="link" onClick={() => window.location.reload()}>Refresh</button>
    </div>
  );
}