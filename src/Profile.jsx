import AccountActions from "./AccountActions";
const initialsOf = (name) =>
  (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

export default function Profile({
    workspace, workspaceName, role, canEdit, isOwner, unread, displayName, onOpen, onYear, onName, onNotes, onBackupCsv, onBackupFull,
}) {
  const items = [
    ["Alerts" + (unread > 0 ? ` (${unread})` : ""), () => onOpen("alerts")],
    ["Statistics", () => onOpen("stats")],
    ["Year overview", onYear],
    ...(canEdit ? [["Notes summary", onNotes]] : []),
    ["Public holidays", () => onOpen("holidays")],
    ["Theme", () => onOpen("theme")],
        ["Privacy notice", () => window.open("/privacy.html", "_blank")],
        ["Terms of Use", () => window.open("/terms.html", "_blank")],
    ...(canEdit ? [["Manage people", () => onOpen("people")], ["Leave types and limits", () => onOpen("types")]] : []),
    ...(isOwner ? [["Members and roles", () => onOpen("members")]] : []),
        ...(isOwner ? [["Download leave records", onBackupCsv], ["Download full backup", onBackupFull]] : []),
  ];

  return (
    <>
      <div className="card">
        <div className="pn-person">
          <div className="avatar" style={{ background: "var(--accent)" }}>{initialsOf(displayName)}</div>
          <div className="entry-body">
            <strong>{displayName}</strong>
            <div className="muted">Signed in as {role} · {workspaceName}</div>
          </div>
          <button className="link" onClick={onName}>Edit name</button>
        </div>
      </div>

      <div className="menu">
        {items.map(([label, run]) => (
          <button key={label} className="menu-item" onClick={run}>
            <span>{label}</span>
            <span>›</span>
          </button>
        ))}
      </div>
<AccountActions workspace={workspace} isOwner={isOwner} />
      <p className="muted" style={{ textTransform: "none" }}>
        Use the dropdown at the very top to switch business, and Sign out there too.
      </p>
    </>
  );
}