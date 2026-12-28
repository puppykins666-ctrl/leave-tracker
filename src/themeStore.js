const KEY = "lt-theme";
export const ACCENTS = ["graphite", "blue", "indigo", "terracotta"];

export function loadTheme() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return {
      mode: v?.mode === "light" ? "light" : "dark",
      festive: !!v?.festive,
      accent: ACCENTS.includes(v?.accent) ? v.accent : "graphite",
    };
  } catch {
    return { mode: "dark", festive: false, accent: "graphite" };
  }
}

// Sets attributes on the page; the CSS does the rest
export function applyTheme(t) {
  const root = document.documentElement;
  root.dataset.theme = t.mode;
  root.dataset.festive = t.festive ? "on" : "off";
  root.dataset.accent = t.accent;
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch {
    /* ignore */
  }
    const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && bg) meta.content = bg;
}