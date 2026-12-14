const KEY = "lt-theme";

export function loadTheme() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return { mode: v?.mode === "light" ? "light" : "dark", festive: !!v?.festive };
  } catch {
    return { mode: "dark", festive: false };
  }
}

// Sets two attributes on the page; the CSS does the rest
export function applyTheme(t) {
  const root = document.documentElement;
  root.dataset.theme = t.mode;
  root.dataset.festive = t.festive ? "on" : "off";
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch {
    /* ignore */
  }
}