import { useState } from "react";
import { supabase } from "./supabase";

export default function Auth() {
  const [mode, setMode] = useState("signin"); // "signin", "signup" or "forgot"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setMessage("");

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message);
      else if (!data.session) setMessage("Check your email to confirm your account, then sign in.");
    } else if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) setMessage(error.message);
      else setMessage("If that email has an account, a reset link is on its way. Check your inbox and spam folder.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
    }

    setBusy(false);
  }

  function go(next) {
    setMode(next);
    setMessage("");
  }

  const titles = { signin: "Welcome back", signup: "Create your account", forgot: "Reset your password" };

  return (
    <div className="app auth">
      <h1>Leave Tracker</h1>
      <p className="muted">{titles[mode]}</p>

      <div className="field">
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && mode === "forgot" && email && submit()}
        />
      </div>

      {mode !== "forgot" && (
        <div className="field">
          <label>Password (6+ characters)</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
        </div>
      )}

      {message && <p className="preview warn">{message}</p>}

      <button
        className="primary"
        disabled={busy || !email || (mode !== "forgot" && password.length < 6)}
        onClick={submit}
      >
        {mode === "signin" ? "Sign in" : mode === "signup" ? "Sign up" : "Send reset link"}
      </button>

      {mode === "signin" && (
        <button className="close" onClick={() => go("forgot")}>Forgot password?</button>
      )}
      <button className="close" onClick={() => go(mode === "signin" ? "signup" : "signin")}>
        {mode === "signin" ? "Need an account? Sign up" : "Back to sign in"}
      </button>
    </div>
  );
}