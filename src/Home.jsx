import { eachDay, dayOfWeek, parseKey, leaveDays } from "./helpers";

export default function Home({
  employees, leave, types, holidays, todayKey, limitFor, pendingCount, primary, onPick, onSeeAll,
}) {
  const active = employees.filter((e) => !e.archived);
  const thisYear = Number(todayKey.slice(0, 4));
  const isWorkday = (emp, k) => !(k in holidays) && !emp.daysOff.includes(dayOfWeek(k));

  // People off today
  const away = new Set(
    leave
      .filter((l) => l.startDate <= todayKey && todayKey <= l.endDate)
      .map((l) => active.find((e) => e.id === l.employeeId))
      .filter((e) => e && isWorkday(e, todayKey))
      .map((e) => e.id)
  ).size;

  // Share of the team's yearly allowance not yet used (only counts types with a limit)
  let limitTotal = 0;
  let usedTotal = 0;
  active.forEach((emp) => {
    types.forEach((t) => {
      const lim = limitFor(emp, t);
      if (lim == null || lim <= 0) return;
      const used = leave
        .filter((l) => l.employeeId === emp.id && l.type === t)
        .reduce((a, l) => a + leaveDays(emp, l.startDate, l.endDate, l.portion, holidays, thisYear), 0);
      limitTotal += lim;
      usedTotal += Math.min(used, lim);
    });
  });
  const balance = limitTotal > 0 ? Math.round((1 - usedTotal / limitTotal) * 100) : null;

  // Next few leave entries, starting from their first working day that isn't in the past
  const upcoming = leave
    .map((l) => {
      const emp = active.find((e) => e.id === l.employeeId);
      if (!emp || l.endDate < todayKey) return null;
      const from = l.startDate < todayKey ? todayKey : l.startDate;
      const first = eachDay(from, l.endDate).find((k) => isWorkday(emp, k));
      return first ? { l, emp, first } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.first < b.first ? -1 : 1))
    .slice(0, 5);

  return (
    <>
      <div className="stats-grid">
        <div className="stat blue">
          <div className="big">{active.length}</div>
          <div className="lbl">Team members</div>
        </div>
        <div className="stat green">
          <div className="big">{away}</div>
          <div className="lbl">On leave today</div>
        </div>
        <div className="stat amber">
          <div className="big">{pendingCount}</div>
          <div className="lbl">Pending requests</div>
        </div>
        <div className="stat teal">
          <div className="big">{balance == null ? "—" : `${balance}%`}</div>
          <div className="lbl">Leave balance (team)</div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h3>Upcoming leave</h3>
          <button className="link" onClick={onSeeAll}>View calendar</button>
        </div>

        {upcoming.length === 0 && <p className="muted">Nothing coming up.</p>}

        {upcoming.map(({ l, emp, first }) => {
          const d = parseKey(first);
          return (
            <div key={l.id} className="up-row" onClick={() => onPick(first)}>
              <div className="date-chip">
                <b>{d.getDate()}</b>
                <span>{d.toLocaleString("default", { month: "short" })}</span>
              </div>
              <div className="entry-body">
                <strong>{emp.name}</strong>
                <div className="muted">
                  {l.type}
                  {l.portion !== "full" && ` (${l.portion.toUpperCase()} half)`}
                </div>
              </div>
              <span className="dot-sm" style={{ background: emp.color }} />
            </div>
          );
        })}
      </div>

      {primary && (
        <button className="primary" onClick={primary.run}>{primary.label}</button>
      )}
    </>
  );
}