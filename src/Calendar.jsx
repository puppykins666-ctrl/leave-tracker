import { useState } from "react";
import { toKey, parseKey } from "./helpers";
import { Wreath } from "./Festive";
import { TypeIcon } from "./icons";
import {
  NotebookPen,
  Siren,
  ChevronLeft,
  ChevronRight,
  Palmtree,
  Sun,
  ShieldPlus,
  CalendarCheck,
  TreePine,
} from "lucide-react";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const ICONS = {
  vacation: <Palmtree className="ticon" size={16} strokeWidth={1.8} />,
  sick: <ShieldPlus className="ticon" size={16} strokeWidth={1.8} />,
  casual: <Sun className="ticon" size={16} strokeWidth={1.8} />,
  emergency: <Siren className="ticon" size={16} strokeWidth={1.8} />,
  other: <CalendarCheck className="ticon" size={16} strokeWidth={1.8} />,
  holiday: <TreePine className="ticon" size={16} strokeWidth={1.8} />,
};

const SHORT = { sick: "Sick", emergency: "Emerg." };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const labelFor = (type) => SHORT[type] || cap(type);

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
  leaveOn, pendingOn, holidays, noteDates, canEdit, festive, onYear, typeIcons,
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
            <TypeIcon type={lead.type} icons={typeIcons} />
            <span>{labelFor(lead.type)}</span>
            {entries.length > 1 ? (
              <em>+{entries.length - 1}</em>
            ) : (
              lead.portion !== "full" && <em>{lead.portion.toUpperCase()}</em>
            )}
          </div>
        )}

        {canEdit && noteDates.has(key) && (
          <NotebookPen className="note-indicator" size={15} strokeWidth={1.8} />
        )}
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
              <TypeIcon type={e.type} icons={typeIcons} /> {e.employee.name} · {cap(e.type)}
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
      <div className="cal-top">
        <div className="cal-head">
          <button className="cal-nav" onClick={() => step(-1)} aria-label="Previous period">
            <ChevronLeft size={20} strokeWidth={2} />
          </button>

          <h1>{title}</h1>

          <button className="cal-today" onClick={() => onChoose(todayKey)}>
            Today
          </button>

          <button className="cal-nav" onClick={() => step(1)} aria-label="Next period">
            <ChevronRight size={20} strokeWidth={2} />
          </button>
        </div>

        <div className="seg">
          {[["month", "Month"], ["week", "Week"], ["agenda", "Agenda"]].map(([id, label]) => (
            <button key={id} className={view === id ? "on" : ""} onClick={() => setView(id)}>
              {label}
            </button>
          ))}
          <button onClick={onYear}>Year</button>
        </div>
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