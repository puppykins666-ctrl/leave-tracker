import { useState } from "react";
import { parseKey, formatWhen, leaveDays, fmt } from "./helpers";

const short = (k) => parseKey(k).toLocaleDateString("default", { month: "short", day: "numeric" });
const span = (r) => (r.startDate === r.endDate ? short(r.startDate) : `${short(r.startDate)} to ${short(r.endDate)}`);
const COLORS = { pending: "var(--warn)", approved: "var(--ok)", denied: "var(--danger)", cancelled: "var(--muted)" };

export default function Requests({
  requests, employees, leave, holidays, limitFor, userId,
  isManager, canRequest, linked, onNew, onApprove, onDeny, onCancel, onClose,
}) {
  const [denyId, setDenyId] = useState(null);
  const [reason, setReason] = useState("");

  const empOf = (id) => employees.find((e) => e.id === id);
  const pending = requests
    .filter((r) => r.status === "pending")
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1)); // oldest first
  const past = requests.filter((r) => r.status !== "pending").slice(0, 15);

  // What an approver wants to know before deciding
  function review(r) {
    const emp = empOf(r.employeeId);
    if (!emp) return null;
    const count = (l, year) => leaveDays(emp, l.startDate, l.endDate, l.portion, holidays, year);
    const limit = limitFor(emp, r.type);

    // Each calendar year has its own allowance
    const first = Number(r.startDate.slice(0, 4));
    const last = Number(r.endDate.slice(0, 4));
    const years = [];
    for (let year = first; year <= last; year++) {
      const days = count(r, year);
      if (days === 0) continue;
      const used = leave
        .filter((l) => l.employeeId === r.employeeId && l.type === r.type)
        .reduce((a, l) => a + count(l, year), 0);
      years.push({ year, days, used, over: limit != null && used + days > limit });
    }

    // Same dates, and the same part of the day
    const overlaps = (a) =>
      a.startDate <= r.endDate &&
      a.endDate >= r.startDate &&
      (a.portion === "full" || r.portion === "full" || a.portion === r.portion);

    const own = leave.some((l) => l.employeeId === r.employeeId && overlaps(l));
    const clash = [
      ...employees
        .filter((e) => e.id !== r.employeeId && leave.some((l) => l.employeeId === e.id && overlaps(l)))
        .map((e) => e.name),
      ...requests
        .filter((x) => x.id !== r.id && x.status === "pending" && x.employeeId !== r.employeeId && overlaps(x))
        .map((x) => `${empOf(x.employeeId)?.name || "Someone"} (pending)`),
    ];
    const total = years.reduce((a, y) => a + y.days, 0);
    return { emp, years, total, limit, own, clash: [...new Set(clash)] };
  }

  function card(r, manager) {
    const emp = empOf(r.employeeId);
    const info = manager && r.status === "pending" && r.requestedBy !== userId ? review(r) : null;

    return (
      <div key={r.id} className="stat-card">
        <div className="stat-head">
          {emp && <span className="chip-dot" style={{ "--c": emp.color }} />}
          <strong>{emp ? emp.name : "Unknown"}</strong>
          <span className="stat-total status" style={{ color: COLORS[r.status] }}>{r.status}</span>
        </div>

        <div className="muted">
          {r.type} · {span(r)}
          {r.portion !== "full" && ` (${r.portion.toUpperCase()} half)`}
          {info && ` · ${fmt(info.total)} working day${info.total === 1 ? "" : "s"}`}
        </div>
        <div className="muted" style={{ textTransform: "none" }}>Submitted {formatWhen(r.createdAt)}</div>

        {r.note && <p style={{ margin: "8px 0 0" }}>{r.note}</p>}
        {r.decisionNote && (
          <p className="muted" style={{ textTransform: "none", margin: "6px 0 0" }}>
            Manager's note: {r.decisionNote}
          </p>
        )}

        {info && (
          <>
            {info.years.map((y) => (
              <p key={y.year} className={"preview" + (y.over ? " warn" : "")} style={{ marginTop: 8 }}>
                {info.limit != null
                  ? `Would take ${info.emp.name} to ${fmt(y.used + y.days)}/${fmt(info.limit)} ${r.type} for ${y.year}`
                  : `${fmt(y.used)} ${r.type} used so far in ${y.year}, this adds ${fmt(y.days)} (no limit set)`}
              </p>
            ))}
            {info.own && (
              <p className="preview warn" style={{ marginTop: 8 }}>
                {info.emp.name} already has leave on some of these dates.
              </p>
            )}
            {info.clash.length > 0 && (
              <p className="muted" style={{ textTransform: "none", margin: "6px 0 0" }}>
                Also off or waiting in this period: {info.clash.join(", ")}
              </p>
            )}

            {denyId === r.id ? (
              <div className="field" style={{ marginTop: 8 }}>
                <label>Reason for denying (optional)</label>
                <textarea rows="2" value={reason} onChange={(e) => setReason(e.target.value)} />
                <button
                  className="secondary"
                  onClick={() => {
                    onDeny(r.id, reason.trim());
                    setDenyId(null);
                    setReason("");
                  }}
                >
                  Confirm deny
                </button>
                <button className="close" onClick={() => setDenyId(null)}>Cancel</button>
              </div>
            ) : (
              <div className="row" style={{ marginTop: 8 }}>
                <button className="primary" onClick={() => onApprove(r.id)}>Approve</button>
                <button className="secondary" onClick={() => { setDenyId(r.id); setReason(""); }}>Deny</button>
              </div>
            )}
          </>
        )}

        {(!manager || r.requestedBy === userId) && r.status === "pending" && (
          <button className="delete" style={{ marginTop: 8 }} onClick={() => onCancel(r.id)}>
            Cancel request
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <h2>{isManager ? "Leave requests" : "My requests"}</h2>

      {canRequest && <button className="primary" onClick={onNew}>New request</button>}
      {!isManager && !linked && (
        <p className="muted">
          Your account isn't linked to a name on the calendar yet. Ask a manager to link it, then you can request leave.
        </p>
      )}

      {isManager ? (
        <>
          <h3 className="subhead">Waiting for a decision ({pending.length})</h3>
          {pending.length === 0 && <p className="muted">Nothing waiting.</p>}
          {pending.map((r) => card(r, true))}

          {past.length > 0 && <h3 className="subhead">Recently decided</h3>}
          {past.map((r) => card(r, true))}
        </>
      ) : (
        <>
          {requests.length === 0 && <p className="muted">You haven't made any requests yet.</p>}
          {requests.map((r) => card(r, false))}
        </>
      )}

      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}