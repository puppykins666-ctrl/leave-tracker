import { useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { parseKey } from "./helpers";

const short = (k) => parseKey(k).toLocaleString("default", { day: "numeric", month: "short" });

export default function NotesSummary({
  year, onYearChange, leave, notes, dayNotes, employees, onJump, onBack,
}) {
  const [q, setQ] = useState("");
  const [who, setWho] = useState("all");
  const [kind, setKind] = useState("all");

  const y = String(year);
  const items = [];

  // Private reasons attached to leave entries
  leave.forEach((l) => {
    const text = notes[l.id];
    if (!text || !l.startDate.startsWith(y)) return;
    const emp = employees.find((e) => e.id === l.employeeId);
    items.push({
      id: "l" + l.id,
      kind: "leave",
      date: l.startDate,
      endDate: l.endDate,
      who: emp ? emp.id : null,
      name: emp ? emp.name : "Unknown",
      color: emp ? emp.color : "#888",
      label: l.type + (l.portion !== "full" ? ` (${l.portion.toUpperCase()} half)` : ""),
      text,
    });
  });

  // Notes pinned to a date
  dayNotes.forEach((n) => {
    if (!n.date.startsWith(y)) return;
    items.push({
      id: "d" + n.id,
      kind: "day",
      date: n.date,
      endDate: n.date,
      who: null,
      name: "Day note",
      color: "var(--accent)",
      label: "",
      text: n.note,
    });
  });

  const needle = q.trim().toLowerCase();
  const shown = items
    .filter((it) => kind === "all" || it.kind === kind)
    .filter((it) => who === "all" || it.who === who)
    .filter(
      (it) =>
        !needle ||
        it.text.toLowerCase().includes(needle) ||
        it.name.toLowerCase().includes(needle) ||
        it.label.toLowerCase().includes(needle)
    )
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1));

  // Group by month
  const groups = [];
  shown.forEach((it) => {
    const key = it.date.slice(0, 7);
    let g = groups[groups.length - 1];
    if (!g || g.key !== key) {
      g = { key, title: parseKey(it.date).toLocaleString("default", { month: "long" }), rows: [] };
      groups.push(g);
    }
    g.rows.push(it);
  });

  return (
    <>
      <div className="card-head">
        <h2 style={{ margin: 0 }}>Notes summary</h2>
        <button className="link" onClick={onBack}>Back</button>
      </div>
      <p className="muted" style={{ textTransform: "none" }}>
        Private notes. Only owners and admins can see these.
      </p>

      <div className="year-nav">
        <button onClick={() => onYearChange(-1)} aria-label="Previous year"><ChevronLeft size={18} /></button>
        <strong>{year}</strong>
        <button onClick={() => onYearChange(1)} aria-label="Next year"><ChevronRight size={18} /></button>
      </div>

      <div className="notes-tools">
        <div className="notes-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search notes, names, types"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select value={who} onChange={(e) => setWho(e.target.value === "all" ? "all" : e.target.value)}>
          <option value="all">Everyone</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>
        <select value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="all">All notes</option>
          <option value="leave">Leave notes</option>
          <option value="day">Day notes</option>
        </select>
      </div>

      <p className="muted" style={{ textTransform: "none" }}>
        {shown.length} note{shown.length === 1 ? "" : "s"}
        {shown.length !== items.length && ` of ${items.length}`} in {year}
      </p>

      {groups.length === 0 && <p className="muted">No notes match.</p>}

      {groups.map((g) => (
        <div key={g.key}>
          <h3 className="subhead">{g.title}</h3>
          {g.rows.map((it) => {
            const d = parseKey(it.date);
            return (
              <div key={it.id} className="up-row" onClick={() => onJump(it.date)}>
                <div className="date-chip">
                  <b>{d.getDate()}</b>
                  <span>{d.toLocaleString("default", { month: "short" })}</span>
                </div>
                <div className="entry-body">
                  <div>
                    <span className="dot-sm" style={{ background: it.color, display: "inline-block", marginRight: 8 }} />
                    <strong>{it.name}</strong>
                    {it.label && <span className="muted"> · {it.label}</span>}
                  </div>
                  {it.endDate !== it.date && (
                    <div className="muted" style={{ textTransform: "none" }}>
                      {short(it.date)} to {short(it.endDate)}
                    </div>
                  )}
                  <div className="note-text">{it.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
}