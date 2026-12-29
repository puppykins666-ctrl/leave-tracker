import {
  Home, CalendarDays, ClipboardList, Users, PieChart, Settings, Bell, Palette, LogOut, NotebookPen,
} from "lucide-react";

export default function Sidebar({
  tab, onChange, showRequests, pending, canEdit,
  onTeam, onYear, onTheme, themeName,
}) {
  const item = (key, label, Icon, active, run, badge) => (
    <button key={key} className={"side-item" + (active ? " active" : "")} onClick={run}>
      <Icon size={20} />
      <span>{label}</span>
      {badge > 0 && <b className="badge">{badge}</b>}
    </button>
  );

  return (
    <aside className="sidebar">
      <div className="side-brand">
        <div className="brand-mark"><CalendarDays /></div>
        <div>
          <div className="brand-name">Leave<span>Quest</span></div>
          <div className="brand-sub">Plan • Manage • Stay Organised</div>
        </div>
      </div>

      <nav className="side-nav">
        {item("home", "Dashboard", Home, tab === "home", () => onChange("home"))}
        {item("calendar", "Calendar", CalendarDays, tab === "calendar", () => onChange("calendar"))}
        {showRequests &&
          item("requests", "Requests", ClipboardList, tab === "requests", () => onChange("requests"), pending)}
        {canEdit && item("team", "Team", Users, false, onTeam)}
        {canEdit && item("notes", "Notes", NotebookPen, tab === "notes", () => onChange("notes"))}
        {item("year", "Year Overview", PieChart, false, onYear)}
        {item("settings", "Settings", Settings, tab === "profile", () => onChange("profile"))}
      </nav>

      <button className="side-theme" onClick={onTheme}>
        <Palette size={18} />
        <span>{themeName}</span>
      </button>
    </aside>
  );
}

const initialsOf = (name) =>
  (name || "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

export function TopBar({
  workspaceName, switcher, displayName, role, unread, onBell, onUser, onSignOut,
}) {
  return (
    <div className="topbar">
      {switcher || <div className="top-ws">{workspaceName}</div>}
      <div className="top-right">
        <button className="bell" onClick={onBell} aria-label="Alerts">
          <Bell />
          {unread > 0 && <span className="badge-dot">{unread}</span>}
        </button>
        <button className="top-user" onClick={onUser} title="Edit your name">
          <div className="avatar" style={{ background: "var(--accent)" }}>{initialsOf(displayName)}</div>
          <div className="top-who">
            <div className="top-name">{displayName}</div>
            <div className="top-role">{role}</div>
          </div>
        </button>
        {onSignOut && (
          <button className="top-out" onClick={onSignOut} aria-label="Sign out" title="Sign out">
            <LogOut size={18} />
          </button>
        )}
      </div>
    </div>
  );
}