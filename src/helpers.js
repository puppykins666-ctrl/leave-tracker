export const pad = (n) => String(n).padStart(2, "0");
export const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

export const parseKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const dayOfWeek = (key) => parseKey(key).getDay();

export const formatDate = (key) =>
  parseKey(key).toLocaleDateString("default", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

export const fmt = (n) => (Number.isInteger(n) ? n : n.toFixed(1));

// Every date key from start to end, inclusive
export function eachDay(start, end) {
  const out = [];
  const dt = parseKey(start);
  while (true) {
    const k = toKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
    if (k > end) break;
    out.push(k);
    dt.setDate(dt.getDate() + 1);
  }
  return out;
}

// One band of color: a single color, or several split with hard edges
function slices(colors, angle) {
  if (colors.length === 1) return `linear-gradient(${colors[0]}aa, ${colors[0]}aa)`;
  const step = 100 / colors.length;
  const stops = colors.map((c, i) => `${c}aa ${i * step}% ${(i + 1) * step}%`).join(", ");
  return `linear-gradient(${angle}, ${stops})`;
}

// Highlighter look: full days fill the cell, AM fills the top, PM fills the bottom
export function highlightStyle(entries) {
  const colorsFor = (p) => [
    ...new Set(entries.filter((e) => e.portion === p).map((e) => e.employee.color)),
  ];
  const full = colorsFor("full");
  const am = colorsFor("am");
  const pm = colorsFor("pm");

  const layers = [];
  if (am.length) layers.push({ img: slices(am, "90deg"), size: "100% 50%", pos: "top" });
  if (pm.length) layers.push({ img: slices(pm, "90deg"), size: "100% 50%", pos: "bottom" });
  if (full.length) layers.push({ img: slices(full, "135deg"), size: "100% 100%", pos: "center" });
  if (layers.length === 0) return {};

  return {
    backgroundImage: layers.map((l) => l.img).join(", "),
    backgroundSize: layers.map((l) => l.size).join(", "),
    backgroundPosition: layers.map((l) => l.pos).join(", "),
    backgroundRepeat: "no-repeat",
  };
}

// "Wed, Dec 9, 3:42 PM"
export const formatWhen = (ts) =>
  new Date(ts).toLocaleString("default", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// Working days a leave range covers (halves count 0.5). Pass a year to count just that year.
export function leaveDays(emp, startDate, endDate, portion, holidays, year) {
  const per = portion === "full" ? 1 : 0.5;
  return (
    eachDay(startDate, endDate).filter(
      (k) =>
        (year == null || k.startsWith(`${year}-`)) &&
        !(k in holidays) &&
        !emp.daysOff.includes(dayOfWeek(k))
    ).length * per
  );
}