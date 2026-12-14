import { useState } from "react";
import { supabase } from "./supabase";

export default function Workspace({ email, onCreated, onCancel, onSignOut }) {
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function create() {
    setBusy(true);
    setMessage("");
    const { data, error } = await supabase
      .from("workspaces")
      .insert({ name: name.trim(), country })
      .select()
      .single();
    setBusy(false);
    if (error) setMessage(error.message);
    else onCreated(data.id);
  }

  return (
    <div className="app auth">
      <h1>Create your business</h1>
      <p className="muted">Signed in as {email}. You'll be the owner.</p>

      <div className="field">
        <label>Business name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="field">
        <label>Country code for holidays (2 letters, e.g. US, GB, JM, TT)</label>
        <input
          type="text"
          maxLength={2}
          value={country}
          onChange={(e) => setCountry(e.target.value.toUpperCase())}
        />
      </div>

      {message && <p className="preview warn">{message}</p>}

      <button className="primary" disabled={busy || !name.trim()} onClick={create}>
        Create business
      </button>
      {onCancel && <button className="close" onClick={onCancel}>Cancel</button>}
      {!onCancel && <button className="close" onClick={onSignOut}>Sign out</button>}
    </div>
  );
}