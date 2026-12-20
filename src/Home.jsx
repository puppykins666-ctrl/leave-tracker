import {
  Users, UserCheck, Palmtree, Clock, CheckCircle2, XCircle, Info,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import { eachDay, dayOfWeek, parseKey, toKey, formatWhen } from "./helpers";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const addDays = (key, n) => {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d.getFullYear(), d.getMonth(), d.getDate());
};
const mondayOf = (key) => addDays(key, -((parseKey(key).getDay() + 6) % 7));
const longDay = (k) =>
  parseKey(k).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const shortDay = (k) => parseKey(k).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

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
  employees, leave, holidays, todayKey, pendingCount, primary, onPick, onSeeAll,
  requests = [], displayName, onRequests,
  picked, onSelect, // the selected day is shared with the day panel
}) {
  const sel = picked || todayKey;

  const active = employees.filter((e) => !e.archived);
  const works = (emp, k) => !(k in holidays) && !emp.daysOff.includes(dayOfWeek(k));

  // Who is working, and who of those is away, on a given day
  function dayInfo(k) {
    const working = active.filter((e) => works(e, k));
    const awayEntries = [];
    working.forEach((emp) => {
      const l = leave.find((x) => x.employeeId === emp.id && x.startDate <= k && k <= x.endDate);
      if (l) awayEntries.push({ emp, l });
    });
    return { working: working.length, away: awayEntries.length, awayEntries };
  }

  const today = dayInfo(todayKey);
  const availableToday = today.working - today.away;

  /* ----- Greeting ----- */
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const first = (displayName || "").trim().split(/\s+/)[0];
  const monthYear = parseKey(todayKey).toLocaleString("default", { month: "long", year: "numeric" });

  /* ----- Week strip (follows the selected day) ----- */
  const weekStart = mondayOf(sel);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const shiftWeek = (delta) => onSelect(addDays(sel, delta * 7));

  const selInfo = dayInfo(sel);
  const names = selInfo.awayEntries
    .map(({ emp, l }) => `${emp.name} (${l.type}${l.portion !== "full" ? " " + l.portion.toUpperCase() : ""})`)
    .join(", ");

  let noteTitle;
  if (sel in holidays) noteTitle = `Public holiday: ${holidays[sel]}`;
  else if (selInfo.working === 0) noteTitle = "Nobody is scheduled to work this day.";
  else if (selInfo.away === 0) noteTitle = `Everyone is in on ${longDay(sel)}.`;
  else noteTitle = `${selInfo.away} away on ${longDay(sel)}.`;

  /* ----- Upcoming leave ----- */
  const upcoming = leave
    .map((l) => {
      const emp = active.find((e) => e.id === l.employeeId);
      if (!emp || l.endDate < todayKey) return null;
      const from = l.startDate < todayKey ? todayKey : l.startDate;
      const firstDay = eachDay(from, l.endDate).find((k) => works(emp, k));
      return firstDay ? { l, emp, first: firstDay } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (a.first < b.first ? -1 : 1))
    .slice(0, 5);

  const activity = requests.slice(0, 5);

  return (
    <>
      <div className="home-greet">
        <h1>Good {part}{first ? `, ${first}` : ""}!</h1>
        <p>Here's your team overview for {monthYear}.</p>
      </div>

      <div className="stats-grid">
        <div className="stat blue">
          <div className="stat-ic"><Users size={22} /></div>
          <div>
            <div className="big">{active.length}</div>
            <div className="lbl">Team members</div>
          </div>
        </div>
        <div className="stat green">
          <div className="stat-ic"><UserCheck size={22} /></div>
          <div>
            <div className="big">{availableToday}</div>
            <div className="lbl">Available today</div>
          </div>
        </div>
        <div className="stat amber">
          <div className="stat-ic"><Palmtree size={22} /></div>
          <div>
            <div className="big">{today.away}</div>
            <div className="lbl">On leave today</div>
          </div>
        </div>
        <div className="stat teal" style={{ cursor: "pointer" }} onClick={onRequests}>
          <div className="stat-ic"><Clock size={22} /></div>
          <div>
            <div className="big">{pendingCount}</div>
            <div className="lbl">Pending requests</div>
          </div>
        </div>
      </div>

      <div className="dash-row wide">
        <div className="card">
          <div className="av-head">
            <h3>Team availability</h3>
            <div className="av-nav">
              <button onClick={() => shiftWeek(-1)} aria-label="Previous week"><ChevronLeft size={16} /></button>
              <span className="av-range">{shortDay(days[0])} to {shortDay(days[6])}</span>
              <button onClick={() => shiftWeek(1)} aria-label="Next week"><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="av-strip">
            {days.map((k) => {
              const info = dayInfo(k);
              const off = info.working === 0;
              return (
                <button
                  key={k}
                  className={"av-day" + (k === sel ? " sel" : "") + (k === todayKey ? " today" : "")}
                  onClick={() => onSelect(k)}
                >
                  <span className="av-dow">{DOW[parseKey(k).getDay()]}</span>
                  <span className="av-num">{parseKey(k).getDate()}</span>
                  <span className="av-dots">
                    {off && <i style={{ background: "var(--muted)" }} />}
                    {!off && info.away === 0 && <i style={{ background: "var(--ok)" }} />}
                    {!off &&
                      info.awayEntries.slice(0, 3).map(({ emp }) => (
                        <i key={emp.id} style={{ background: emp.color }} />
                      ))}
                  </span>
                  <span className={"av-lbl" + (!off && info.away === 0 ? " ok" : "")}>
                    {off ? (k in holidays ? "Holiday" : "Day off") : info.away === 0 ? "All present" : `${info.away} away`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="av-note">
            <div className="av-note-main">
              {noteTitle}
              {names && <small>{names}</small>}
            </div>
            {/* Phones have no day panel, so this link stays there. Hidden on desktop by CSS. */}
            <button className="link" onClick={() => onPick(sel)}>View details</button>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Off today</h3>
          </div>

          {today.awayEntries.length === 0 && <p className="muted">Everyone is in today.</p>}

          {today.awayEntries.map(({ emp, l }) => (
            <div key={emp.id} className="up-row" onClick={() => onSelect(todayKey)}>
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

      <div className="dash-row">
        <div className="card">
          <div className="card-head">
            <h3>Upcoming leave</h3>
            <button className="link" onClick={onSeeAll}>View calendar</button>
          </div>

          {upcoming.length === 0 && <p className="muted">Nothing coming up.</p>}

          {upcoming.map(({ l, emp, first: f }) => {
            const d = parseKey(f);
            return (
              <div key={l.id} className="up-row" onClick={() => onPick(f)}>
                <div className="date-chip">
                  <b>{d.getDate()}</b>
                  <span>{d.toLocaleString("default", { month: "short" })}</span>
                </div>
                <div className="entry-body">
                  <strong>{emp.name}</strong>
                  <div className="muted">
                    {l.type}
                    {l.portion !== "full" && ` (${l.portion.toUpperCase()} half)`}
                    {l.endDate !== f && ` · until ${shortDay(l.endDate)}`}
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
      </div>

      {primary && (
        <button className="primary home-primary" onClick={primary.run}>{primary.label}</button>
      )}
    </>
  );
}