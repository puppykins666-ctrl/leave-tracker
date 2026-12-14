import { useState } from "react";

export default function DayNotes({ notes, onAdd, onUpdate, onDelete }) {
  const [text, setText] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  return (
    <>
      <h3 className="subhead">Private notes for this day</h3>

      {notes.length === 0 && <p className="muted">No notes yet.</p>}

      {notes.map((n) =>
        editId === n.id ? (
          <div key={n.id} className="entry">
            <div className="entry-body">
              <div className="field">
                <textarea rows="3" value={editText} onChange={(e) => setEditText(e.target.value)} />
              </div>
              <button
                className="secondary"
                disabled={!editText.trim()}
                onClick={() => {
                  onUpdate(n.id, editText.trim());
                  setEditId(null);
                }}
              >
                Save note
              </button>
              <button className="close" onClick={() => setEditId(null)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div key={n.id} className="entry">
            <div className="entry-body" style={{ whiteSpace: "pre-wrap" }}>{n.note}</div>
            <div className="entry-actions">
              <button
                className="delete"
                onClick={() => {
                  setEditId(n.id);
                  setEditText(n.note);
                }}
              >
                Edit
              </button>
              <button className="delete" onClick={() => onDelete(n.id)}>Delete</button>
            </div>
          </div>
        )
      )}

      <div className="field" style={{ marginTop: 10 }}>
        <label>Add a note (only owners and admins can see these)</label>
        <textarea
          rows="2"
          value={text}
          placeholder="e.g. Spoke to Ava today about lateness"
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <button
        className="secondary"
        disabled={!text.trim()}
        onClick={() => {
          onAdd(text.trim());
          setText("");
        }}
      >
        Add note
      </button>
    </>
  );
}