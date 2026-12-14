import { useState } from "react";
import { supabase } from "./supabase";

export default function ResetPassword({ onDone }) {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (password !== again) return setMessage("The two passwords don't match.");
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage(error.message);
    else onDone();
  }

  return (
    <div className="app auth">
      <h1>Choose a new password</h1>

      <div className="field">
        <label>New password (6+ characters)</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="field">
        <label>Type it again</label>
        <input
          type="password"
          value={again}
          onChange={(e) => setAgain(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && password.length >= 6 && save()}
        />
      </div>

      {message && <p className="preview warn">{message}</p>}

      <button className="primary" disabled={busy || password.length < 6} onClick={save}>
        Save new password
      </button>
    </div>
  );
}