import { toKey, fmt, highlightStyle } from "./helpers";

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];

export default function Year({
  year, employees, leaveOn, holidays, todayKey,
  onYearChange, onPickMonth, onPickDay, onClose,
}) {
  const totals = {};

  const months = Array.from({ length: 12 }, (_, m) => {
    const first = new Date(year, m, 1).getDay();
    const dim = new Date(year, m + 1, 0).getDate();
    const cells = Array(first).fill(null);
    const notes = [];

    for (let d = 1; d <= dim; d++) {
      const key = toKey(year, m, d);
      const entries = leaveOn(key);
      entries.forEach((e) => {
        totals[e.employee.id] = (totals[e.employee.id] || 0) + (e.portion === "full" ? 1 : 0.5);
      });
      if (key in holidays) notes.push(`${d} ${holidays[key]}`);
      cells.push({ d, key, entries });
    }

    const name = new Date(year, m, 1).toLocaleString("default", { month: "long" });
    return { m, name, cells, notes };
  });

  return (
    <div className="year-view">
      <div className="year-wrap">
        <div className="year-top">
          <div className="year-nav">
            <button onClick={() => onYearChange(-1)}>‹</button>
            <strong>{year}</strong>
            <button onClick={() => onYearChange(1)}>›</button>
          </div>
                    <div className="year-actions">
            <button className="year-close" onClick={() => window.print()}>Print</button>
            <button className="year-close" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="year-legend">
                    {employees.filter((e) => !e.archived || totals[e.id]).map((e) => (
            <span key={e.id} className="legend-item">
              <span className="legend-swatch" style={{ background: e.color }} />
              {e.name}
              <strong>{fmt(totals[e.id] || 0)}</strong>
            </span>
          ))}
        </div>

        <div className="year-grid">
          {months.map(({ m, name, cells, notes }) => (
            <div key={m} className="ymonth">
              <button className="ymonth-title" onClick={() => onPickMonth(m)}>{name}</button>

              <div className="ygrid">
                {WEEK.map((w, i) => (
                  <div key={i} className="yweekday">{w}</div>
                ))}
                {cells.map((c, i) =>
                  c === null ? (
                    <div key={i} className="ycell empty" />
                  ) : (
                    <div
                      key={i}
                      className={
                        "ycell" +
                        (c.key in holidays ? " holiday" : "") +
                        (c.key === todayKey ? " today" : "")
                      }
                      style={highlightStyle(c.entries)}
                      onClick={() => onPickDay(m, c.key)}
                    >
                      {c.d}
                    </div>
                  )
                )}
              </div>

              {notes.length > 0 && (
                <div className="ynotes">
                  {notes.map((n) => (
                    <div key={n}>{n}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}