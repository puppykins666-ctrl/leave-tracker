import { formatWhen } from "./helpers";

export default function Notifications({ items, onRead, onClose }) {
  const unreadIds = items.filter((n) => !n.is_read).map((n) => n.id);

  return (
    <>
      <h2>Alerts</h2>

      {unreadIds.length > 0 && (
        <button className="secondary" onClick={() => onRead(unreadIds)}>Mark all as read</button>
      )}
      {items.length === 0 && <p className="muted">No alerts yet.</p>}

      {items.map((n) => (
        <div
          key={n.id}
          className="entry"
          style={{ cursor: n.is_read ? "default" : "pointer" }}
          onClick={() => !n.is_read && onRead([n.id])}
        >
          <div className="entry-body">
            <div className={n.is_read ? "" : "unread"}>
              {!n.is_read && "● "}
              {n.message}
            </div>
            <div className="muted" style={{ textTransform: "none" }}>
              {n.submitted_at && `Request submitted ${formatWhen(n.submitted_at)} · `}
              Alert {formatWhen(n.created_at)}
            </div>
          </div>
        </div>
      ))}

      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}