import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function Members({ workspaceId, onClose }) {
  const [list, setList] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("admin");
  const [message, setMessage] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  async function refresh() {
    const { data, error } = await supabase.rpc("list_members", { ws: workspaceId });
    if (error) setMessage(error.message);
    else setList(data);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function add() {
    setMessage("");
    const { error } = await supabase.rpc("add_member", {
      ws: workspaceId,
      member_email: email,
      member_role: role,
    });
    if (error) setMessage(error.message);
    else {
      setEmail("");
      refresh();
    }
  }

  async function changeRole(userId, newRole) {
    const { error } = await supabase
      .from("members")
      .update({ role: newRole })
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId);
    if (error) setMessage(error.message);
    else refresh();
  }

  async function remove(userId) {
    const { error } = await supabase
      .from("members")
      .delete()
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId);
    setConfirmId(null);
    if (error) setMessage(error.message);
    else refresh();
  }

  return (
    <>
      <h2>Members</h2>

      {message && <p className="preview warn">{message}</p>}

      {list.map((m) => (
        <div key={m.user_id} className="entry">
          <div className="entry-body">
            <strong>{m.email}</strong>
            <div className="muted">{m.role}</div>
          </div>

          {m.role !== "owner" &&
            (confirmId === m.user_id ? (
              <>
                <button className="delete" onClick={() => remove(m.user_id)}>Yes, remove</button>
                <button className="delete" onClick={() => setConfirmId(null)}>No</button>
              </>
            ) : (
              <>
                <select
                  className="ws-select"
                  value={m.role}
                  onChange={(e) => changeRole(m.user_id, e.target.value)}
                >
                  <option value="admin">admin</option>
                  <option value="viewer">viewer</option>
                                    <option value="staff">staff</option>
                </select>
                <button className="delete" onClick={() => setConfirmId(m.user_id)}>Remove</button>
              </>
            ))}
        </div>
      ))}

      <h3 className="subhead">Add a person</h3>
      <div className="field">
        <label>Their email (they must have signed up already)</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label>Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="admin">Admin (can edit)</option>
          <option value="viewer">Viewer (read only)</option>
                    <option value="staff">Staff (can request leave)</option>
        </select>
      </div>
      <button className="primary" disabled={!email.trim()} onClick={add}>Add to business</button>
      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}