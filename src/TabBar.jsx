const I = (children) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const icons = {
  home: I(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>),
  calendar: I(<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  requests: I(<><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12h6M9 16h4" /></>),
  profile: I(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>),
  bell: I(<><path d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z" /><path d="M10 21h4" /></>),
};

export function AppBar({ name, unread, onBell }) {
  return (
    <div className="appbar">
      <div className="brand">
        <span className="brand-mark">{icons.calendar}</span>
        <div>
          <div className="brand-name">Leave<span>Tracker</span></div>
          <div className="brand-sub">{name}</div>
        </div>
      </div>
      <button className="bell" onClick={onBell} aria-label="Alerts">
        {icons.bell}
        {unread > 0 && <span className="badge-dot">{unread}</span>}
      </button>
    </div>
  );
}

export default function TabBar({ tab, onChange, showRequests, pending }) {
  const items = [
    ["home", "Home"],
    ["calendar", "Calendar"],
    ...(showRequests ? [["requests", "Requests"]] : []),
    ["profile", "Profile"],
  ];

  return (
    <nav className="tabbar">
      {items.map(([id, label]) => (
        <button key={id} className={"tab" + (tab === id ? " active" : "")} onClick={() => onChange(id)}>
          {icons[id]}
          {label}
          {id === "requests" && pending > 0 && <span className="badge">{pending}</span>}
        </button>
      ))}
    </nav>
  );
}