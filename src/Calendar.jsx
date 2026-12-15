import { useState } from "react";
import { toKey, parseKey } from "./helpers";
import { Wreath } from "./Festive";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const svg = (d) => (
  <svg className="ticon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);

const ICONS = {
  vacation: svg(<><path d="M12 21c0-5 .6-8 2.2-11" /><path d="M14.2 10C13 7 10 6 7 7c2 .2 4 1.2 5 3" /><path d="M14.2 10c0-3 2.2-5 5-5-2 1-3 3-3 5" /><path d="M14.2 10c2.2 0 4 1.2 5 3.2-2-1-3.600-1.200-5-1" /><path d="M8 21h8" /></>),
  sick: svg(<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z" />),
  casual: svg(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2" /></>),
  emergency: svg(<><path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z" /><path d="M12 9v6M9 12h6" /></>),
  other: svg(<><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 15l2 2 4-4" /></>),
  holiday: svg(<><path d="M12 3l5 7h-3l4 6H6l4-6H7z" /><path d="M12 16v5" /></>),
};
const SHORT = { sick: "Sick", emergency: "Emerg." };
const labelFor = (type) => SHORT[type] || cap(type);
const iconFor = (type) => ICONS[type] || ICONS.other;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function shift(key, days) {
  const d = parseKey(key);
  d.setDate(d.getDate() + days);
  return toKey(d.getFullYear(), d.getMonth(), d.getDate());
}

// Each person's own color. Several people on one day split the tile into slices.
// Translucent color over the dark tile, stronger at the top and fading down
function tileStyle(entries) {
  const colorsFor = (p) => [
    ...new Set(entries.filter((e) => e.portion === p).map((e) => e.employee.color)),
  ];
  const band = (colors, angle) => {
    if (colors.length === 1) return `linear-gradient(${angle}, ${colors[0]}cc, ${colors[0]}4d)`;
    const step = 100 / colors.length;
    const stops = colors.map((c, i) => `${c}99 ${i * step}% ${(i + 1) * step}%`).join(", ");
    return `linear-gradient(${angle}, ${stops})`;
  };

  const full = colorsFor("full");
  const am = colorsFor("am");
  const pm = colorsFor("pm");

  const layers = [];
  if (am.length) layers.push({ img: band(am, "90deg"), size: "100% 50%", pos: "top" });
  if (pm.length) layers.push({ img: band(pm, "90deg"), size: "100% 50%", pos: "bottom" });
  if (full.length) layers.push({ img: band(full, "170deg"), size: "100% 100%", pos: "center" });
  if (layers.length === 0) return {};

  return {
    backgroundImage: layers.map((l) => l.img).join(", "),
    backgroundSize: layers.map((l) => l.size).join(", "),
    backgroundPosition: layers.map((l) => l.pos).join(", "),
    backgroundRepeat: "no-repeat",
  };
}

export default function Calendar({
  year, month, todayKey, picked, onChoose, onOpen, onMonth, dir, onTouchStart, onTouchEnd,
  leaveOn, pendingOn, holidays, noteDates, canEdit, festive,
}) {
  const [view, setView] = useState("month");

  const monthName = new Date(year, month, 1).toLocaleString("default", { month: "long" });
  const pickedDate = parseKey(picked);
  const title =
    view === "week"
      ? `${pickedDate.toLocaleString("default", { month: "long" })} ${pickedDate.getFullYear()}`
      : `${monthName} ${year}`;

  function step(delta) {
    if (view === "week") onChoose(shift(picked, delta * 7));
    else onMonth(delta);
  }

  /* ----- Month grid ----- */
  const first = new Date(year, month, 1).getDay();
  const dim = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)];

  function tile(day, i) {
    if (day === null) return <div key={i} className="cell empty" />;
    const key = toKey(year, month, day);
    const entries = leaveOn(key);
    const holiday = holidays[key];
    const waiting = pendingOn(key);
    const lead = entries[0];

    const style = tileStyle(entries);
        if (lead) style.border = `1px solid ${lead.employee.color}cc`;
    if (entries.length === 0 && waiting.length > 0) {
      const c = waiting[0].employee.color;
      style.backgroundImage = `repeating-linear-gradient(45deg, ${c}55 0 5px, transparent 5px 10px)`;
    }
    if (waiting.length > 0) style.border = `2px dashed ${waiting[0].employee.color}`;

    const cls =
      "cell tcell" +
      (key === todayKey ? " today" : "") +
      (holiday ? " holiday" : "") +
      (key === picked ? " picked" : "");

    return (
      <div key={i} className={cls} style={style} onClick={() => onOpen(key)}>
        {festive && key === todayKey && <Wreath />}
        <span className="num">{day}</span>

        {holiday && (
          <div className="tlabel holi">
            {ICONS.holiday}
            <span>{holiday}</span>
          </div>
        )}

        {lead && (
          <div className="tlabel">
            {iconFor(lead.type)}
                       <span>{labelFor(lead.type)}</span>
            {entries.length > 1 ? (
              <em>+{entries.length - 1}</em>
            ) : (
              lead.portion !== "full" && <em>{lead.portion.toUpperCase()}</em>
            )}
          </div>
        )}

        {canEdit && noteDates.has(key) && <span className="note-dot" />}
      </div>
    );
  }

  /* ----- Rows for week and agenda ----- */
  function row(key) {
    const d = parseKey(key);
    const entries = leaveOn(key);
    const waiting = pendingOn(key);
    const holiday = holidays[key];
    return (
      <div key={key} className={"vrow" + (key === picked ? " picked" : "")} onClick={() => onOpen(key)}>
        <div className="date-chip">
          <b>{d.getDate()}</b>
          <span>{WEEK[d.getDay()]}</span>
        </div>
        <div className="vrow-body">
          {holiday && (
            <span className="pill" style={{ background: "#be3455" }}>
              {ICONS.holiday} {holiday}
            </span>
          )}
          {entries.map((e) => (
            <span key={e.id} className="pill" style={{ background: e.employee.color }}>
              {iconFor(e.type)} {e.employee.name} · {cap(e.type)}
              {e.portion !== "full" && ` (${e.portion.toUpperCase()})`}
            </span>
          ))}
          {waiting.map((r) => (
            <span key={r.id} className="pill ghost">
              {r.employee.name} · {r.type} · waiting
            </span>
          ))}
          {!holiday && entries.length === 0 && waiting.length === 0 && <span className="muted">Nobody off</span>}
        </div>
      </div>
    );
  }

  const weekStart = shift(picked, -pickedDate.getDay());
  const weekKeys = Array.from({ length: 7 }, (_, i) => shift(weekStart, i));

  const agendaKeys = Array.from({ length: dim }, (_, i) => toKey(year, month, i + 1)).filter(
    (k) => leaveOn(k).length > 0 || pendingOn(k).length > 0 || holidays[k]
  );

  return (
    <>
      <div className="cal-head">
        <button onClick={() => step(-1)}>‹</button>
        <h1>{title}</h1>
        <button onClick={() => step(1)}>›</button>
      </div>

      <div className="seg">
        {[["month", "Month"], ["week", "Week"], ["agenda", "Agenda"]].map(([id, label]) => (
          <button key={id} className={view === id ? "on" : ""} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>

      <div
        key={`${view}-${year}-${month}`}
        className={"page " + dir}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {view === "month" && (
          <div className="grid">
            {WEEK.map((w) => (
              <div key={w} className="weekday">{w}</div>
            ))}
            {cells.map(tile)}
          </div>
        )}

        {view === "week" && <div className="vlist">{weekKeys.map(row)}</div>}

        {view === "agenda" && (
          <div className="vlist">
            {agendaKeys.length === 0 && <p className="muted">Nothing booked this month.</p>}
            {agendaKeys.map(row)}
          </div>
        )}
      </div>
    </>
  );
}