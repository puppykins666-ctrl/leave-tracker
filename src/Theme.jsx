import { ACCENTS } from "./themeStore";

const SWATCH = { graphite: "#6b6b73", blue: "#2f6fbf", indigo: "#7162e8", terracotta: "#b8593b" };

export default function Theme({ theme, onChange, onClose }) {
  const chip = (on, label, change, color) => (
    <button
      key={label}
      className={"chip" + (on ? "" : " off")}
      style={color ? { "--c": color } : undefined}
      aria-pressed={on}
      onClick={() => onChange({ ...theme, ...change })}
    >
      {color && <span className="chip-dot" style={{ background: color }} />}
      {label}
    </button>
  );

  return (
    <>
      <h2>Appearance</h2>
      <p className="muted">Saved on this device only, so everyone can choose their own.</p>

      <h3 className="subhead">Brightness</h3>
      <div className="chips">
        {chip(theme.mode === "dark", "Dark", { mode: "dark" })}
        {chip(theme.mode === "light", "Light", { mode: "light" })}
      </div>

      <h3 className="subhead">Colour{theme.festive && " (turn Christmas off to see it)"}</h3>
      <div className="chips">
        {ACCENTS.map((a) => chip(theme.accent === a, a, { accent: a }, SWATCH[a]))}
      </div>

      <h3 className="subhead">Festive</h3>
      <div className="chips">
        {chip(theme.festive, "Christmas on", { festive: true })}
        {chip(!theme.festive, "Off", { festive: false })}
      </div>

      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}