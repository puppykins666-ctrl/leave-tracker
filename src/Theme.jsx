export default function Theme({ theme, onChange, onClose }) {
  return (
    <>
      <h2>Appearance</h2>
      <p className="muted">Saved on this device only, so everyone can choose their own.</p>

      <h3 className="subhead">Brightness</h3>
      <div className="chips">
        <button
          className={"chip" + (theme.mode === "dark" ? "" : " off")}
          onClick={() => onChange({ ...theme, mode: "dark" })}
        >
          Dark
        </button>
        <button
          className={"chip" + (theme.mode === "light" ? "" : " off")}
          onClick={() => onChange({ ...theme, mode: "light" })}
        >
          Light
        </button>
      </div>

      <h3 className="subhead">Festive</h3>
      <div className="chips">
        <button
          className={"chip" + (theme.festive ? "" : " off")}
          onClick={() => onChange({ ...theme, festive: true })}
        >
          Christmas on
        </button>
        <button
          className={"chip" + (theme.festive ? " off" : "")}
          onClick={() => onChange({ ...theme, festive: false })}
        >
          Off
        </button>
      </div>

      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}