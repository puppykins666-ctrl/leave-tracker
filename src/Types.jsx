import { useState } from "react";
import { ICON_CHOICES, TypeIcon, iconName } from "./icons";

const parse = (v) => {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : Math.max(0, n);
};

export default function Types({
  types, leave, defaults, icons, onAdd, onRemove, onSetDefault, onSetIcon, onAllowances, onClose,
}) {
  const [name, setName] = useState("");
  const [openIcon, setOpenIcon] = useState(null);

  return (
    <>
      <h2>Leave types</h2>

      {types.map((t) => {
        const count = leave.filter((l) => l.type === t).length;
        return (
          <div key={t}>
            <div className="entry">
              <button className="icon-btn" onClick={() => setOpenIcon(openIcon === t ? null : t)} aria-label="Change icon">
                <TypeIcon type={t} icons={icons} size={20} />
              </button>
              <div className="entry-body">
                <strong style={{ textTransform: "capitalize" }}>{t}</strong>
                <div className="muted">
                  {count} entr{count === 1 ? "y" : "ies"}
                  {count > 0 && " (in use, can't remove)"}
                </div>
              </div>
              <input
                className="allow-input"
                type="number"
                min="0"
                step="0.5"
                placeholder="No limit"
                key={defaults[t] ?? "none"}
                defaultValue={defaults[t] ?? ""}
                onBlur={(e) => onSetDefault(t, parse(e.target.value))}
              />
              {count === 0 && (
                <button className="delete" onClick={() => onRemove(t)}>Remove</button>
              )}
            </div>

            {openIcon === t && (
              <div className="icon-grid">
                {Object.entries(ICON_CHOICES).map(([key, C]) => (
                  <button
                    key={key}
                    className={"icon-opt" + (iconName(t, icons) === key ? " on" : "")}
                    onClick={() => {
                      onSetIcon(t, key);
                      setOpenIcon(null);
                    }}
                  >
                    <C size={20} />
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <p className="muted">Tap an icon to change it. The box on each row is the yearly days allowed for everyone. Leave it empty for no limit.</p>

      <button className="secondary" onClick={onAllowances}>Set per-person limits</button>

      <h3 className="subhead">Add a type</h3>
      <div className="field">
        <label>Name (e.g. maternity, study, bereavement)</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <button
        className="primary"
        disabled={!name.trim()}
        onClick={() => {
          onAdd(name);
          setName("");
        }}
      >
        Add type
      </button>
      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}