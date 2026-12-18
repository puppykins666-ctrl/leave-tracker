import { CalendarDays, Plus, Users, Pencil } from "lucide-react";
import { formatDate } from "./helpers";
import { TypeIcon } from "./icons";
import DayNotes from "./DayNotes";

export default function DayPanel({
  picked, holidayName, entries, waiting, notes, typeIcons,
  canEdit, canRequest,
  dayNotes, onAddNote, onUpdateNote, onDeleteNote,
  onEdit, onDelete, onAddLeave, onRequest, onTeam,
}) {
  const nobody = entries.length === 0 && waiting.length === 0 && !holidayName;

  return (
    <aside className="day-side">
      <div className="ds-head">
        <div className="ds-icon"><CalendarDays size={22} /></div>
        <h3>{formatDate(picked)}</h3>
      </div>

      {holidayName && <p className="holiday-banner">Public holiday: {holidayName}</p>}
      {nobody && <p className="muted">Nobody is off this day.</p>}

      {entries.map((l) => (
        <div key={l.id} className="ds-entry">
          <div className="pn-type">
            <TypeIcon type={l.type} icons={typeIcons} />
            <span style={{ textTransform: "capitalize" }}>{l.type}</span>
          </div>
          <div className="pn-person">
            <div className="avatar" style={{ background: l.employee.color }}>
              {l.employee.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="entry-body">
              <strong>{l.employee.name}</strong>
              <div className="muted">
                {l.portion === "full" ? "Full day" : `Half day (${l.portion.toUpperCase()})`}
              </div>
            </div>
          </div>
          {canEdit && notes[l.id] && (
            <div className="pn-notes">
              <div className="muted">Notes</div>
              <div>{notes[l.id]}</div>
            </div>
          )}
          {canEdit && (
            <div className="ds-actions">
              <button className="delete" onClick={() => onEdit(l)}>
                <Pencil size={12} /> Edit
              </button>
              <button
                className="delete"
                onClick={() => {
                  if (window.confirm(`Delete this leave for ${l.employee.name}?`)) onDelete(l.id);
                }}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ))}

      {waiting.map((r) => (
        <div key={r.id} className="ds-entry">
          <div className="pn-person">
            <div className="avatar" style={{ background: r.employee.color, opacity: 0.6 }}>
              {r.employee.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="entry-body">
              <strong>{r.employee.name}</strong>
              <div className="muted">{r.type} · waiting for approval</div>
            </div>
          </div>
        </div>
      ))}

      {canEdit && (
        <DayNotes
          key={picked}
          notes={dayNotes}
          onAdd={onAddNote}
          onUpdate={onUpdateNote}
          onDelete={onDeleteNote}
        />
      )}

      <h4 className="ds-sub">Quick actions</h4>
      {canEdit && (
        <button className="primary" onClick={onAddLeave}>
          <Plus size={16} style={{ verticalAlign: "-3px" }} /> Add leave for this day
        </button>
      )}
      {canRequest && (
        <button className="primary" onClick={onRequest}>Request leave for this day</button>
      )}
      {canEdit && (
        <button className="secondary" onClick={onTeam}>
          <Users size={16} style={{ verticalAlign: "-3px" }} /> View team
        </button>
      )}
    </aside>
  );
}