import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function People({
  workspaceId, isOwner, employees, leave,
  onDelete, onLink, onUnlink, onArchive, onRestore, onClose, onEdit,
}) {
  const [confirmId, setConfirmId] = useState(null);
  const [linkId, setLinkId] = useState(null);
  const [email, setEmail] = useState("");
  const [emails, setEmails] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isOwner) return;
    supabase.rpc("list_members", { ws: workspaceId }).then(({ data }) => {
      if (data) setEmails(Object.fromEntries(data.map((m) => [m.user_id, m.email])));
    });
  }, [workspaceId, isOwner]);

  async function link(empId) {
    setMessage("");
    const err = await onLink(empId, email);
    if (err) return setMessage(err);
    setLinkId(null);
    setEmail("");
  }

  async function unlink(empId) {
    setMessage("");
    const err = await onUnlink(empId);
    if (err) setMessage(err);
  }

  const active = employees.filter((e) => !e.archived);
  const archived = employees.filter((e) => e.archived);
  const countOf = (id) => leave.filter((l) => l.employeeId === id).length;
  const entries = (n) => `${n} leave entr${n === 1 ? "y" : "ies"}`;

  function removeButtons(e) {
    return confirmId === e.id ? (
      <>
        <button
          className="delete"
          onClick={() => {
            onDelete(e.id);
            setConfirmId(null);
          }}
        >
          Yes, delete
        </button>
        <button className="delete" onClick={() => setConfirmId(null)}>No</button>
      </>
    ) : (
      <button className="delete" onClick={() => setConfirmId(e.id)}>Delete</button>
    );
  }

  return (
    <>
      <h2>Manage people</h2>

      {message && <p className="preview warn">{message}</p>}
      {active.length === 0 && <p className="muted">No active people.</p>}

      {active.map((e) => {
        const confirming = confirmId === e.id;
        const linking = linkId === e.id;

        return (
          <div key={e.id} className="entry">
            <span className="swatch" style={{ background: e.color }} />
            <div className="entry-body">
              <strong>{e.name}</strong>
              <div className="muted">
                {confirming
                  ? `Deleting also erases their ${entries(countOf(e.id))} and removes them from the stats. For someone who left, use Archive instead. Are you sure?`
                  : entries(countOf(e.id))}
              </div>

              {!confirming && (
                <div className="muted" style={{ textTransform: "none" }}>
                  {e.userId
                    ? `Linked: ${isOwner ? emails[e.userId] || "an account" : "has an account"}`
                    : "No account linked"}
                </div>
              )}

              {linking && (
                <div className="field" style={{ marginTop: 8 }}>
                  <input
                    type="email"
                    placeholder="Their account email"
                    value={email}
                    onChange={(ev) => setEmail(ev.target.value)}
                  />
                  <button className="secondary" disabled={!email.trim()} onClick={() => link(e.id)}>
                    Link account
                  </button>
                  <button className="close" onClick={() => setLinkId(null)}>Cancel</button>
                </div>
              )}
            </div>

            {!linking && (
              <div className="entry-actions">
                {confirming ? (
                  removeButtons(e)
                ) : (
                  <>
                    {isOwner &&
                      (e.userId ? (
                        <button className="delete" onClick={() => unlink(e.id)}>Unlink</button>
                      ) : (
                        <button
                          className="delete"
                          onClick={() => {
                            setLinkId(e.id);
                            setMessage("");
                          }}
                        >
                          Link
                        </button>
                      ))}
                                          <button className="delete" onClick={() => onEdit(e)}>Edit</button>
                    <button className="delete" onClick={() => onArchive(e.id)}>Archive</button>
                    {removeButtons(e)}
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
                   {archived.length > 0 && (
        <>
          <h3 className="subhead">Archived (past staff)</h3>
          {archived.map((e) => (
            <div key={e.id} className="entry">
              <span className="swatch" style={{ background: e.color, opacity: 0.5 }} />
              <div className="entry-body">
                <strong>{e.name}</strong>
                <div className="muted">
                  {confirmId === e.id
                    ? `Deleting erases their ${entries(countOf(e.id))} for good. Sure?`
                    : entries(countOf(e.id))}
                </div>
              </div>
              <div className="entry-actions">
                {confirmId !== e.id && (
                  <button className="delete" onClick={() => onRestore(e.id)}>Restore</button>
                )}
                {removeButtons(e)}
              </div>
            </div>
          ))}
        </>
      )}

      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}