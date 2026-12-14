export default function Profile({ workspaceName, role, canEdit, isOwner, unread, onOpen, onYear }) {
  const items = [
    ["Alerts" + (unread > 0 ? ` (${unread})` : ""), () => onOpen("alerts")],
    ["Statistics", () => onOpen("stats")],
    ["Year overview", onYear],
    ["Public holidays", () => onOpen("holidays")],
    ["Theme", () => onOpen("theme")],
    ...(canEdit ? [["Manage people", () => onOpen("people")], ["Leave types and limits", () => onOpen("types")]] : []),
    ...(isOwner ? [["Members and roles", () => onOpen("members")]] : []),
  ];

  return (
    <>
      <div className="card">
        <strong>{workspaceName}</strong>
        <div className="muted">You are signed in as {role}</div>
      </div>

      <div className="menu">
        {items.map(([label, run]) => (
          <button key={label} className="menu-item" onClick={run}>
            <span>{label}</span>
            <span>›</span>
          </button>
        ))}
      </div>

      <p className="muted" style={{ textTransform: "none" }}>
        Use the dropdown at the very top to switch business, and Sign out there too.
      </p>
    </>
  );
}