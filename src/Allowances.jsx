const parse = (v) => {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : Math.max(0, n);
};

export default function Allowances({ employees, types, defaults, onSet, onClose }) {
  return (
    <>
      <h2>Per-person limits</h2>
      <p className="muted">
        Type a number to override the default for one person. Empty means they use the default shown in the box.
      </p>

      {employees.length === 0 && <p className="muted">Add a person first.</p>}

      {employees.map((e) => (
        <div key={e.id} className="stat-card">
          <div className="stat-head">
            <span className="chip-dot" style={{ "--c": e.color }} />
            <strong>{e.name}</strong>
          </div>
          {types.map((t) => (
            <div key={t} className="stat-row">
              <span className="stat-label">{t}</span>
              <input
                className="allow-input wide"
                type="number"
                min="0"
                step="0.5"
                placeholder={defaults[t] != null ? `Default ${defaults[t]}` : "No limit"}
                key={e.allowances?.[t] ?? "none"}
                defaultValue={e.allowances?.[t] ?? ""}
                onBlur={(ev) => onSet(e.id, t, parse(ev.target.value))}
              />
            </div>
          ))}
        </div>
      ))}

      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}