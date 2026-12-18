import { useState } from "react";

export default function NameForm({ initial, onSave, onClose }) {
  const [name, setName] = useState(initial || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit() {
    if (!name.trim()) return;
    setBusy(true);
    const problem = await onSave(name.trim());
    setBusy(false);
    if (problem) setErr(problem);
  }

  return (
    <>
      <h2>Your name</h2>
      <p className="muted" style={{ textTransform: "none" }}>
        Shown in the top bar. Other people see your name as your manager entered it on the team list.
      </p>

      <div className="field">
        <label>Display name</label>
        <input
          type="text"
          value={name}
          maxLength={60}
          autoFocus
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Michael Eli"
        />
      </div>

      {err && <p className="preview warn">{err}</p>}

      <button className="primary" disabled={!name.trim() || busy} onClick={submit}>
        {busy ? "Saving..." : "Save name"}
      </button>
      <button className="close" onClick={onClose}>Cancel</button>
    </>
  );
}