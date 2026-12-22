import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { toKey, parseKey } from "./helpers";
import { Wreath } from "./Festive";
import { TypeIcon } from "./icons";
import { NotebookPen, ChevronLeft, ChevronRight, TreePine } from "lucide-react";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_ROWS = 3; // chip rows per day tile (the last row becomes "+N more")

const HOLIDAY_ICON = <TreePine className="ticon" size={16} strokeWidth={1.8} />;

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const initialsOf = (name) => {
  const w = name.trim().split(/\s+/);
  return (w.length > 1 ? w[0][0] + w[1][0] : name.trim().slice(0, 2)).toUpperCase();
};
const firstName = (name) => name.trim().split(/\s+/)[0];

function shift(key, days) {
  const d = parseKey(key);
  d.setDate(d.getDate() + days);
  return toKey(d.getFullYear(), d.getMonth(), d.getDate());
}

export default function Calendar({
  year, month, todayKey, picked, onChoose, onOpen, onMonth, onTouchStart, onTouchEnd,
  leaveOn, pendingOn, holidays, noteDates, canEdit, festive, onYear, typeIcons,
}) {
  const [view, setView] = useState("month");

  /* ----- Page curl when the month changes ----- */
  const [turn, setTurn] = useState(null);
  const lastMonth = useRef({ year, month });
  const stackRef = useRef(null);

  // Layout effect: runs before the screen is painted, so the new month never flashes first
  useLayoutEffect(() => {
    const prev = lastMonth.current;
    lastMonth.current = { year, month };

    if (view !== "month") {
      setTurn(null);
      return;
    }
    if (prev.year === year && prev.month === month) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = stackRef.current;
    const forward = year * 12 + month > prev.year * 12 + prev.month;
    setTurn({
      id: Date.now(),
      dir: forward ? "next" : "prev",
      from: prev,
      w: el.offsetWidth,
      h: el.offsetHeight,
    });
  }, [year, month, view]);

  // Safety net in case the animation-end event never arrives
  useEffect(() => {
    if (!turn) return;
    const t = setTimeout(() => setTurn(null), 1200);
    return () => clearTimeout(t);
  }, [turn]);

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
  const dim = new Date(year, month + 1, 0).getDate();

  function tile(day, i, tileYear, tileMonth) {
    if (day === null) return <div key={i} className="cell empty" />;
    const key = toKey(tileYear, tileMonth, day);
    const entries = leaveOn(key);
    const holiday = holidays[key];
    const waiting = pendingOn(key);

    // Everyone off (or waiting for approval) that day, one chip each
    const all = [
      ...entries.map((e) => ({
        id: "l" + e.id, employee: e.employee, type: e.type, portion: e.portion, pending: false,
      })),
      ...waiting.map((r) => ({
        id: "r" + r.id, employee: r.employee, type: r.type, portion: r.portion, pending: true,
      })),
    ];
    const shown = all.slice(0, all.length > MAX_ROWS ? MAX_ROWS - 1 : MAX_ROWS);
    const extra = all.length - shown.length;

    const cls =
      "cell tcell" +
      (key === todayKey ? " today" : "") +
      (holiday ? " holiday" : "") +
      (key === picked ? " picked" : "");

    return (
      <div key={i} className={cls} onClick={() => onOpen(key)}>
        {festive && key === todayKey && <Wreath />}
        <span className="num">{day}</span>

        {holiday && (
          <div className="tlabel holi">
            {HOLIDAY_ICON}
            <span>{holiday}</span>
          </div>
        )}

        {shown.length > 0 && (
          <div className="chips-col">
            {shown.map((c) => (
              <span
                key={c.id}
                className={"chip-e" + (c.pending ? " pending" : "")}
                style={{ "--c": c.employee.color }}
                title={`${c.employee.name} · ${cap(c.type)}${c.pending ? " (waiting for approval)" : ""}`}
              >
                <TypeIcon type={c.type} icons={typeIcons} />
                <b className="ini">{initialsOf(c.employee.name)}</b>
                <span className="nm">{firstName(c.employee.name)}</span>
                {c.portion !== "full" && <small>{c.portion.toUpperCase()}</small>}
                {c.pending && <small className="pend">?</small>}
              </span>
            ))}
            {extra > 0 && (
              <span className="more">
                +{extra}<i> more</i>
              </span>
            )}
          </div>
        )}

        {canEdit && noteDates.has(key) && (
          <NotebookPen className="note-indicator" size={15} strokeWidth={1.8} />
        )}
      </div>
    );
  }

  function monthGrid(gridYear, gridMonth) {
    const firstDay = new Date(gridYear, gridMonth, 1).getDay();
    const daysInMonth = new Date(gridYear, gridMonth + 1, 0).getDate();
    const gridCells = [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    return (
           <div className="grid" key={`${gridYear}-${gridMonth}`}>
        {WEEK.map((w) => (
          <div key={w} className="weekday">{w}</div>
        ))}
        {gridCells.map((day, i) => tile(day, i, gridYear, gridMonth))}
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
              {HOLIDAY_ICON} {holiday}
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

  // Going forward: the OLD month peels off the new one.
  // Going back: the NEW month is laid back down over the old one.
  const curling = view === "month" && turn;
  const under = curling && turn.dir === "prev" ? turn.from : { year, month };
  const over = curling ? (turn.dir === "next" ? turn.from : { year, month }) : null;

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
        ref={stackRef}
        className="page-stack"
        style={curling ? { height: turn.h, overflow: "hidden" } : undefined}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {view === "month" && monthGrid(under.year, under.month)}

        {view === "week" && <div className="vlist">{weekKeys.map(row)}</div>}

        {view === "agenda" && (
          <div className="vlist">
            {agendaKeys.length === 0 && <p className="muted">Nothing booked this month.</p>}
            {agendaKeys.map(row)}
          </div>
        )}

        {curling && (
          <div
            key={turn.id}
            className={"curl " + turn.dir}
            style={{ "--w": turn.w + "px", "--h": turn.h + "px" }}
            onAnimationEnd={(e) => e.target === e.currentTarget && setTurn(null)}
            aria-hidden="true"
          >
            <div className="curl-cast" />
            <div className="curl-front">{monthGrid(over.year, over.month)}</div>
            <div className="curl-flap" />
          </div>
        )}
      </div>
    </>
  );
}