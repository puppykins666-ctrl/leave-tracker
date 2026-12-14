import { useState } from "react";
import { parseKey, eachDay, fmt } from "./helpers";

export default function Stats({ employees, leave, holidays, year, types, limitFor, onYearChange, onClose }) {
  const [only, setOnly] = useState("all");
  const shown = only === "all" ? types : [only];

  let rows = employees.map((emp) => {
    const byType = Object.fromEntries(types.map((t) => [t, 0]));

    leave
      .filter((l) => l.employeeId === emp.id)
      .forEach((l) => {
        eachDay(l.startDate, l.endDate).forEach((k) => {
          if (!k.startsWith(`${year}-`)) return;
          if (k in holidays) return;
          if (emp.daysOff.includes(parseKey(k).getDay())) return;
          byType[l.type] = (byType[l.type] || 0) + (l.portion === "full" ? 1 : 0.5);
        });
      });

    const total = shown.reduce((a, t) => a + (byType[t] || 0), 0);
    return { emp, byType, total };
  });

  if (only !== "all") rows = [...rows].sort((a, b) => b.total - a.total);
    // Archived people only appear for years where they actually have leave
  rows = rows.filter((r) => !r.emp.archived || Object.values(r.byType).some((v) => v > 0));

  const maxVal = Math.max(1, ...rows.flatMap((r) => shown.map((t) => r.byType[t] || 0)));
  const teamTotal = rows.reduce((a, r) => a + r.total, 0);
  const teamByType = types.map((t) => [t, rows.reduce((a, r) => a + (r.byType[t] || 0), 0)]);

  return (
    <>
      <h2>Leave statistics</h2>

      <div className="year-nav">
        <button onClick={() => onYearChange(-1)}>‹</button>
        <strong>{year}</strong>
        <button onClick={() => onYearChange(1)}>›</button>
      </div>

      <div className="field">
        <label>Show</label>
        <select value={only} onChange={(e) => setOnly(e.target.value)}>
          <option value="all">All leave types</option>
          {types.map((t) => (
            <option key={t} value={t}>Only {t}</option>
          ))}
        </select>
      </div>

      {rows.length === 0 && <p className="muted">Add a person first.</p>}

      {rows.map(({ emp, byType, total }) => {
        const headLimit = only === "all" ? null : limitFor(emp, only);
        return (
          <div key={emp.id} className="stat-card">
            <div className="stat-head">
              <span className="chip-dot" style={{ "--c": emp.color }} />
                           <strong>{emp.name}{emp.archived ? " (archived)" : ""}</strong>
              <span className={"stat-total" + (headLimit != null && total > headLimit ? " over" : "")}>
                {fmt(total)}
                {headLimit != null && `/${fmt(headLimit)}`}{" "}
                {only === "all" ? "days" : only}
              </span>
            </div>

            {shown.map((t) => {
              const used = byType[t] || 0;
              const limit = limitFor(emp, t);
              const pct = limit != null && limit > 0 ? Math.min(used / limit, 1) : used / maxVal;
              return (
                <div key={t} className="stat-row">
                  <span className="stat-label">{t}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${pct * 100}%`, background: emp.color }}
                    />
                  </div>
                  <span className={"stat-num" + (limit != null && used > limit ? " over" : "")}>
                    {fmt(used)}
                    {limit != null && `/${fmt(limit)}`}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}

      <p className="preview">
        {only === "all"
          ? `Team total for ${year}: ${fmt(teamTotal)} days`
          : `Team total ${only} for ${year}: ${fmt(teamTotal)} days`}
      </p>

      {only === "all" && (
        <p className="muted team-types">
          {teamByType.map(([t, n]) => `${t} ${fmt(n)}`).join(" · ")}
        </p>
      )}

      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}