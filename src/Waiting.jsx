import { useEffect } from "react";
import AccountActions from "./AccountActions";

export default function Waiting({ email, onRefresh, onCreate, onSignOut }) {
  // Checks again every 15 seconds, so it moves on by itself once a manager adds them
  useEffect(() => {
    const t = setInterval(onRefresh, 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="app auth">
      <h1>Almost there</h1>
      <p className="muted" style={{ textTransform: "none" }}>
        You're signed in as {email}, but you haven't been added to a business yet.
      </p>

      <p className="preview">
        If you work for a business that uses LeaveQuest, ask your manager to add this email
        under Members. This screen will update on its own once they do.
      </p>

      <button className="primary" onClick={onRefresh}>Check again</button>
      <button className="secondary" onClick={onCreate}>I'm a manager: create a business</button>
      <AccountActions />
      <button className="close" onClick={onSignOut}>Sign out</button>
    </div>
  );
}