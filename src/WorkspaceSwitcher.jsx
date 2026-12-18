import { useState } from "react";
import { Building2, ChevronDown, Plus } from "lucide-react";

export default function WorkspaceSwitcher({ memberships, currentId, counts, onSwitch, onNew }) {
  const [open, setOpen] = useState(false);
  const current = memberships.find((m) => m.workspaces.id === currentId) || memberships[0];

  // Does any OTHER business need attention?
  const elsewhere = memberships.some((m) => {
    if (m.workspaces.id === current.workspaces.id) return false;
    const c = counts[m.workspaces.id];
    return c && (c.unread > 0 || c.pending > 0);
  });

  return (
    <div className="ws-switch">
      <button className="ws-btn" onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open}>
        <Building2 size={18} />
        <span className="ws-name">{current.workspaces.name}</span>
        <ChevronDown size={16} />
        {elsewhere && <i className="ws-dot" />}
      </button>

      {open && (
        <>
          <div className="ws-backdrop" onClick={() => setOpen(false)} />
          <div className="ws-menu" role="listbox">
            {memberships.map((m) => {
              const id = m.workspaces.id;
              const c = counts[id] || { unread: 0, pending: 0 };
              return (
                <button
                  key={id}
                  className={"ws-item" + (id === current.workspaces.id ? " on" : "")}
                  onClick={() => {
                    setOpen(false);
                    if (id !== current.workspaces.id) onSwitch(id);
                  }}
                >
                  <span className="ws-item-main">
                    <strong>{m.workspaces.name}</strong>
                    <small>{m.role}</small>
                  </span>
                  {c.unread > 0 && <b className="ws-badge alert">{c.unread} alert{c.unread === 1 ? "" : "s"}</b>}
                  {c.pending > 0 && <b className="ws-badge pend">{c.pending} pending</b>}
                </button>
              );
            })}
            <button
              className="ws-item new"
              onClick={() => {
                setOpen(false);
                onNew();
              }}
            >
              <Plus size={16} /> New business
            </button>
          </div>
        </>
      )}
    </div>
  );
}