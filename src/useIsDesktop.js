import { useState, useEffect } from "react";

export default function useIsDesktop(min = 1024) {
  const query = `(min-width: ${min}px)`;
  const [yes, setYes] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setYes(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);

  return yes;
}