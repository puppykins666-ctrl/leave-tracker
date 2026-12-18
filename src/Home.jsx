import { Users, CalendarCheck, Clock, PieChart, CheckCircle2, XCircle, Info } from "lucide-react";
import { eachDay, dayOfWeek, parseKey, leaveDays, formatWhen } from "./helpers";

const STATUS = {
  pending: { Icon: Clock, cls: "amber" },
  approved: { Icon: CheckCircle2, cls: "green" },
  denied: { Icon: XCircle, cls: "red" },
  declined: { Icon: XCircle, cls: "red" },
  rejected: { Icon: XCircle, cls: "red" },
  cancelled: { Icon: Info, cls: "grey" },
  canceled: { Icon: Info, cls: "grey" },
};

function activityText(r, name) {
  const s = r.status;
  if (s === "pending") return `${name} requested ${r.type} leave`;
  if (s === "approved") return `${name}'s ${r.type} request was approved`;
  if (s === "denied" || s === "declined" || s === "rejected") return `${name}'s ${r.type} request was denied`;
  if (s === "cancelled" || s === "canceled") return `${name}'s ${r.type} request was cancelled`;
  return `${name}'s ${r.type} request: ${s}`;
}

export default function Home({
  employees, leave, types, holidays, todayKey, limitFor, pendingCount, primary, onPick, onSeeAll,
  calendar, requests = [],
}) {
  const active = employees.filter((e) => !e.archived);
  const thisYear = Number(todayKey.slice(0, 4));
  const isWorkday = (emp, k) => !(k in holidays) && !emp.daysOff.includes(dayOfWeek(k));

  // People off today
  const awayList = [];
  leave
    .filter((l) => l.startDate <= todayKey && todayKey <= l.endDate)
    .forEach((l) => {
      const emp = active.find((e) => e.id === l.employeeId);
      if (emp && isWorkday(emp, todayKey) && !awayList.some((a) => a.emp.id === emp.id)) {
        awayList.push({ emp, l });
      }
    });
  const away = awayList.length;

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

  // Newest requests first (the list already arrives newest first)
  const activity = requests.slice(0, 5);

  return (
    <>
      <div className="stats-grid">
        <div className="stat blue">
          <div className="stat-ic"><Users size={22} /></div>
          <div>
            <div className="big">{active.length}</div>
            <div className="lbl">Team members</div>
          </div>
        </div>
        <div className="stat green">
          <div className="stat-ic"><CalendarCheck size={22} /></div>
          <div>
            <div className="big">{away}</div>
            <div className="lbl">On leave today</div>
          </div>
        </div>
        <div className="stat amber">
          <div className="stat-ic"><Clock size={22} /></div>
          <div>
            <div className="big">{pendingCount}</div>
            <div className="lbl">Pending requests</div>
          </div>
        </div>
        <div className="stat teal">
          <div className="stat-ic"><PieChart size={22} /></div>
          <div>
            <div className="big">{balance == null ? "—" : `${balance}%`}</div>
            <div className="lbl">Leave balance (team)</div>
          </div>
        </div>
      </div>

      {calendar && <div className="home-cal">{calendar}</div>}

      <div className="home-cols">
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

        <div className="card">
          <div className="card-head">
            <h3>Recent activity</h3>
          </div>

          {activity.length === 0 && <p className="muted">No requests yet.</p>}

          {activity.map((r) => {
            const emp = employees.find((e) => e.id === r.employeeId);
            const meta = STATUS[r.status] || STATUS.cancelled;
            const Icon = meta.Icon;
            return (
              <div key={r.id} className="up-row" onClick={() => onPick(r.startDate)}>
                <div className={"act-ic " + meta.cls}>
                  <Icon size={18} />
                </div>
                <div className="entry-body">
                  <div>{activityText(r, emp ? emp.name : "Someone")}</div>
                  <div className="muted" style={{ textTransform: "none" }}>
                    {formatWhen(r.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Off today</h3>
          </div>

          {awayList.length === 0 && <p className="muted">Everyone is in today.</p>}

          {awayList.map(({ emp, l }) => (
            <div key={emp.id} className="up-row" onClick={() => onPick(todayKey)}>
              <div className="avatar" style={{ background: emp.color }}>
                {emp.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="entry-body">
                <strong>{emp.name}</strong>
                <div className="muted">
                  {l.type}
                  {l.portion !== "full" && ` (${l.portion.toUpperCase()} half)`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {primary && (
        <button className="primary home-primary" onClick={primary.run}>{primary.label}</button>
      )}
    </>
  );
}