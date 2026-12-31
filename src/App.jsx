import { useState, useEffect } from "react";
import "./App.css";
import { supabase } from "./supabase";
import Stats from "./Stats";
import People from "./People";
import Members from "./Members";
import Types from "./Types";
import Year from "./Year";
import Allowances from "./Allowances";
import Theme from "./Theme";
import DayNotes from "./DayNotes";
import Requests from "./Requests";
import Notifications from "./Notifications";
import useRequests from "./useRequests";
import Home from "./Home";
import Profile from "./Profile";
import TabBar, { AppBar } from "./TabBar";
import Sidebar, { TopBar } from "./Sidebar";
import DayPanel from "./DayPanel";
import NotesSummary from "./NotesSummary";
import NameForm from "./NameForm";
import { downloadLeaveCsv, downloadFullBackup } from "./backup";
import FestiveDecor from "./FestiveDecor";
import useIsDesktop from "./useIsDesktop";
import Calendar from "./Calendar";
import { Garland, Wreath } from "./Festive";
import { loadTheme, applyTheme } from "./themeStore";
import { toKey, parseKey, dayOfWeek, formatDate, eachDay, highlightStyle } from "./helpers";
import useBackButton from "./useBackButton";
import Splash from "./Splash";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PALETTE = ["#f87171", "#60a5fa", "#34d399", "#fbbf24", "#c084fc", "#fb923c", "#2dd4bf", "#f472b6"];

function load(name, fallback) {
  try {
    const v = localStorage.getItem(name);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

const toEmployee = (r) => ({
  id: r.id,
  name: r.name,
  color: r.color,
  daysOff: r.days_off,
  allowances: r.allowances || {},
  userId: r.user_id ?? null,
  archived: !!r.archived,
});
const toLeave = (r) => ({
  id: r.id,
  employeeId: r.employee_id,
  type: r.type,
  startDate: r.start_date,
  endDate: r.end_date,
  portion: r.portion,
});

async function fetchHolidays(code, year) {
  const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${code}`);
  if (!res.ok) throw new Error("Not available");
  const data = await res.json();
  return data.map((h) => ({ date: h.date, name: h.name }));
}

function cellStyle(entries, waiting) {
  const base = highlightStyle(entries);
  if (waiting.length === 0) return base;
  const c = waiting[0].employee.color;
  return {
    ...base,
    ...(entries.length === 0
      ? { backgroundImage: `repeating-linear-gradient(45deg, ${c}66 0 5px, transparent 5px 10px)` }
      : {}),
    outline: `2px dashed ${c}`,
    outlineOffset: "-3px",
  };
}

/* ---------- Form: add / edit / request leave ---------- */
function LeaveForm({ employees, holidays, types, defaultDate, initial, mode, onSave, onClose }) {
  const [employeeId, setEmployeeId] = useState(initial?.employeeId ?? employees[0]?.id);
  const [type, setType] = useState(initial?.type ?? types[0]);
  const [startDate, setStartDate] = useState(initial?.startDate ?? defaultDate);
  const [endDate, setEndDate] = useState(initial?.endDate ?? defaultDate);
  const [portion, setPortion] = useState(initial?.portion ?? "full");
  const [note, setNote] = useState(initial?.note ?? "");

  const emp = employees.find((e) => String(e.id) === String(employeeId));
  const allDays = startDate && endDate ? eachDay(startDate, endDate) : [];
  const workDays = emp
    ? allDays.filter((k) => !emp.daysOff.includes(dayOfWeek(k)) && !(k in holidays))
    : [];
  const skipped = allDays.length - workDays.length;
  const total = workDays.length * (portion === "full" ? 1 : 0.5);
  const canSave = emp && type && workDays.length > 0;

  function changeStart(v) {
    setStartDate(v);
    if (endDate < v) setEndDate(v);
  }

  function submit() {
    if (!canSave) return;
    onSave({ employeeId: emp.id, type, startDate, endDate, portion, note: note.trim() });
  }

  return (
    <>
      <h2>{mode === "request" ? "Request leave" : initial ? "Edit leave" : "Add leave"}</h2>

      <div className="field">
        <label>Employee</label>
        <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>Type</label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="row">
        <div className="field">
          <label>From</label>
          <input type="date" value={startDate} onChange={(e) => changeStart(e.target.value)} />
        </div>
        <div className="field">
          <label>To</label>
          <input type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>Portion of day</label>
        <select value={portion} onChange={(e) => setPortion(e.target.value)}>
          <option value="full">Full day</option>
          <option value="am">Half day (AM)</option>
          <option value="pm">Half day (PM)</option>
        </select>
      </div>

      <div className="field">
        <label>
          {mode === "request"
            ? "Reason (only you and your managers can see this)"
            : "Reason / notes (private, only owners and admins see this)"}
        </label>
        <textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      <p className={canSave ? "preview" : "preview warn"}>
        {!emp
          ? "Add a person first."
          : workDays.length === 0
          ? `All of those dates are days off or holidays for ${emp.name}.`
          : `${total} day${total === 1 ? "" : "s"} of leave` +
            (skipped > 0 ? ` (${skipped} day off/holiday skipped)` : "")}
      </p>

      <button className="primary" disabled={!canSave} onClick={submit}>
        {mode === "request" ? "Send request" : initial ? "Save changes" : "Save leave"}
      </button>
      <button className="close" onClick={onClose}>Cancel</button>
    </>
  );
}

/* ---------- Form: add person ---------- */
function PersonForm({ count, initial, onSave, onClose }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [color, setColor] = useState(initial?.color ?? PALETTE[count % PALETTE.length]);
  const [daysOff, setDaysOff] = useState(initial?.daysOff ?? [0, 6]);

  function toggleDay(d) {
    setDaysOff(daysOff.includes(d) ? daysOff.filter((x) => x !== d) : [...daysOff, d]);
  }

  return (
    <>
      <h2>{initial ? "Edit person" : "Add person"}</h2>

      <div className="field">
        <label>Name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="field">
        <label>Color</label>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
      </div>

      <div className="field">
        <label>Regular days off</label>
        <div className="chips">
          {DAY_NAMES.map((n, d) => (
            <button
              key={d}
              type="button"
              className={"chip" + (daysOff.includes(d) ? "" : " off")}
              onClick={() => toggleDay(d)}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <button
        className="primary"
        disabled={!name.trim()}
        onClick={() => onSave({ name: name.trim(), color, daysOff })}
      >
        {initial ? "Save changes" : "Save person"}
      </button>
      <button className="close" onClick={onClose}>Cancel</button>
    </>
  );
}

/* ---------- Panel: public holidays ---------- */
function HolidaysPanel({
  country, onCountryChange, year, status, list,
  canEdit, isOwner, onAdd, onRemove, onRefresh, onClose,
}) {
  const [date, setDate] = useState(`${year}-01-01`);
  const [name, setName] = useState("");

  return (
    <>
      <h2>Public holidays</h2>

      <div className="field">
        <label>
          Country code (2 letters, e.g. US, GB, CA, JM, TT)
          {!isOwner && " - only the owner can change this"}
        </label>
        <input
          type="text"
          maxLength={2}
          value={country}
          disabled={!isOwner}
          onChange={(e) => onCountryChange(e.target.value.toUpperCase())}
          placeholder="e.g. US"
        />
      </div>

      {status && <p className="preview warn">{status}</p>}

      {country.length === 2 && (
        <button className="secondary" onClick={onRefresh}>Refresh {year} from internet</button>
      )}

      <h3 className="subhead">{year} holidays</h3>
      {list.length === 0 && <p className="muted">None yet for {year}.</p>}
      {list.map((h) => (
        <div key={h.date} className="entry">
          <span className="swatch" style={{ background: "#f87171" }} />
          <div className="entry-body">
            <strong>{h.name}</strong>
            <div className="muted">{formatDate(h.date)}</div>
          </div>
          {canEdit && <button className="delete" onClick={() => onRemove(h.date)}>Remove</button>}
        </div>
      ))}

      {canEdit && (
        <>
          <h3 className="subhead">Add one manually</h3>
          <div className="row">
            <div className="field">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <label>Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </div>
          <button
            className="primary"
            disabled={!date || !name.trim()}
            onClick={() => {
              onAdd({ date, name: name.trim() });
              setName("");
            }}
          >
            Add holiday
          </button>
        </>
      )}
      <button className="close" onClick={onClose}>Done</button>
    </>
  );
}

/* ---------- Main app ---------- */
export default function App({ workspace, role, userId, switcher, onSignOut, displayName, savedName, onSaveName }) {
  const canEdit = role === "owner" || role === "admin";
  const isOwner = role === "owner";
  const isStaff = role === "staff";
  const wsId = workspace.id;

  const today = new Date();
  const todayKey = toKey(today.getFullYear(), today.getMonth(), today.getDate());

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(null);
  const [modal, setModal] = useState(null);
  const [overview, setOverview] = useState(false);
  const [tab, setTab] = useState("home");
  const [picked, setPicked] = useState(todayKey);
  const [dir, setDir] = useState("");
  const [touchStart, setTouchStart] = useState(null);
  const [theme, setTheme] = useState(loadTheme);
  const isDesktop = useIsDesktop();
    const hasRoom = useIsDesktop(1280);
    useBackButton({ tab, setTab, modal, setModal, selected, setSelected, overview, setOverview });

  function changeTheme(t) {
    setTheme(t);
    applyTheme(t);
  }

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [employees, setEmployees] = useState([]);
  const [leave, setLeave] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [notes, setNotes] = useState({});
  const [dayNotes, setDayNotes] = useState([]);
  const [typeDefaults, setTypeDefaults] = useState({});
  const [typeIcons, setTypeIcons] = useState({});
  const [country, setCountry] = useState("");
  const [holidaysManual, setHolidaysManual] = useState([]);
  const [holidaysRemoved, setHolidaysRemoved] = useState([]);

  const [holidaysAuto, setHolidaysAuto] = useState(() => load("lt-holidays-auto", {}));
  const [holidayStatus, setHolidayStatus] = useState("");
  const [retry, setRetry] = useState(0);

  const [hiddenEmployees, setHiddenEmployees] = useState([]);
  const [hiddenTypes, setHiddenTypes] = useState([]);

  useEffect(() => localStorage.setItem("lt-holidays-auto", JSON.stringify(holidaysAuto)), [holidaysAuto]);

  useEffect(() => {
    async function loadAll() {
      const [emps, lv, types, hol, ws, nts] = await Promise.all([
        supabase.from("employees").select("*").eq("workspace_id", wsId).order("name"),
                supabase.rpc("team_leave", { ws: wsId }),
        supabase.from("leave_types").select("name, default_days, icon").eq("workspace_id", wsId).order("name"),
        supabase.from("holidays").select("*").eq("workspace_id", wsId),
        supabase.from("workspaces").select("country").eq("id", wsId).single(),
        canEdit
          ? supabase.from("leave_notes").select("leave_id, note").eq("workspace_id", wsId)
          : Promise.resolve({ data: [], error: null }),
      ]);

      const failed = [emps, lv, types, hol, ws, nts].find((r) => r.error);
      if (failed) {
        setError(failed.error.message);
        setLoading(false);
        return;
      }

      setEmployees(emps.data.map(toEmployee));
      setLeave(lv.data.map(toLeave));
      setNotes(Object.fromEntries(nts.data.map((n) => [n.leave_id, n.note])));
      setLeaveTypes(types.data.map((t) => t.name));
      setTypeDefaults(
        Object.fromEntries(
          types.data.filter((t) => t.default_days != null).map((t) => [t.name, Number(t.default_days)])
        )
      );

      setTypeIcons(Object.fromEntries(types.data.filter((t) => t.icon).map((t) => [t.name, t.icon])));
      setHolidaysManual(hol.data.filter((h) => h.kind === "manual").map((h) => ({ date: h.date, name: h.name })));
      setHolidaysRemoved(hol.data.filter((h) => h.kind === "removed").map((h) => h.date));
      setCountry(ws.data.country || "");
      setLoading(false);
    }
    loadAll();
  }, [wsId]);

  useEffect(() => {
    if (!canEdit) return;
    supabase
      .from("day_notes")
      .select("id, date, note")
      .eq("workspace_id", wsId)
      .order("created_at")
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setDayNotes(data);
      });
  }, [wsId, canEdit]);

  useEffect(() => {
    if (country.length !== 2) {
      setHolidayStatus("");
      return;
    }
    const k = `${country}-${year}`;
    if (holidaysAuto[k]) {
      setHolidayStatus("");
      return;
    }
    let cancelled = false;
    setHolidayStatus("Loading holidays...");
    fetchHolidays(country, year)
      .then((list) => {
        if (cancelled) return;
        setHolidaysAuto((prev) => ({ ...prev, [k]: list }));
        setHolidayStatus("");
      })
      .catch(() => {
        if (cancelled) return;
        setHolidayStatus(`Couldn't load ${country} ${year} holidays. Check the code, or add them manually.`);
      });
    return () => {
      cancelled = true;
    };
  }, [country, year, retry]);

    // Also load next year's holidays, for requests that cross New Year
  useEffect(() => {
    const k = `${country}-${year + 1}`;
    if (country.length !== 2 || holidaysAuto[k]) return;
    fetchHolidays(country, year + 1)
      .then((list) => setHolidaysAuto((prev) => ({ ...prev, [k]: list })))
      .catch(() => {});
  }, [country, year, holidaysAuto]);

  const holidayMap = {};
  Object.entries(holidaysAuto).forEach(([k, list]) => {
    if (k.startsWith(country + "-")) {
      list.forEach((h) => {
        if (!holidaysRemoved.includes(h.date)) holidayMap[h.date] = h.name;
      });
    }
  });
  holidaysManual.forEach((h) => {
    holidayMap[h.date] = h.name;
  });

  const yearHolidays = Object.entries(holidayMap)
    .filter(([d]) => d.startsWith(String(year)))
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, name]) => ({ date, name }));

  function toggle(list, setList, value) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  /* ----- Saving to the database ----- */

  async function addEmployee(data) {
    const { data: row, error } = await supabase
      .from("employees")
      .insert({ workspace_id: wsId, name: data.name, color: data.color, days_off: data.daysOff })
      .select()
      .single();
    if (error) return setError(error.message);
    setEmployees((prev) => [...prev, toEmployee(row)]);
    setModal(null);
  }

  async function updateEmployee(id, data) {
    const { error } = await supabase
      .from("employees")
      .update({ name: data.name, color: data.color, days_off: data.daysOff })
      .eq("id", id);
    if (error) return setError(error.message);
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
    setModal({ kind: "people" });
  }

  async function deleteEmployee(id) {
    const { error } = await supabase.from("employees").delete().eq("id", id);
    if (error) return setError(error.message);
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    setLeave((prev) => prev.filter((l) => l.employeeId !== id));
    setHiddenEmployees((prev) => prev.filter((x) => x !== id));
  }

  async function saveNote(leaveId, text) {
    const t = (text || "").trim();
    if (t) {
      const { error } = await supabase
        .from("leave_notes")
        .upsert({ leave_id: leaveId, workspace_id: wsId, note: t }, { onConflict: "leave_id" });
      if (error) return setError(error.message);
      setNotes((prev) => ({ ...prev, [leaveId]: t }));
    } else {
      const { error } = await supabase.from("leave_notes").delete().eq("leave_id", leaveId);
      if (error) return setError(error.message);
      setNotes((prev) => {
        const next = { ...prev };
        delete next[leaveId];
        return next;
      });
    }
  }

  async function addLeave(data) {
    const { data: row, error } = await supabase
      .from("leave")
      .insert({
        workspace_id: wsId,
        employee_id: data.employeeId,
        type: data.type,
        start_date: data.startDate,
        end_date: data.endDate,
        portion: data.portion,
      })
      .select()
      .single();
    if (error) return setError(error.message);
    setLeave((prev) => [...prev, toLeave(row)]);
    await saveNote(row.id, data.note);
    setModal(null);
  }

  async function updateLeave(id, data) {
    const { data: row, error } = await supabase
      .from("leave")
      .update({
        employee_id: data.employeeId,
        type: data.type,
        start_date: data.startDate,
        end_date: data.endDate,
        portion: data.portion,
      })
      .eq("id", id)
      .select()
      .single();
    if (error) return setError(error.message);
    setLeave((prev) => prev.map((l) => (l.id === id ? toLeave(row) : l)));
    await saveNote(id, data.note);
    setModal(null);
  }

  async function deleteLeave(id) {
    const { error } = await supabase.from("leave").delete().eq("id", id);
    if (error) return setError(error.message);
    setLeave((prev) => prev.filter((l) => l.id !== id));
  }

  async function addDayNote(date, text) {
    const { data: row, error } = await supabase
      .from("day_notes")
      .insert({ workspace_id: wsId, date, note: text })
      .select("id, date, note")
      .single();
    if (error) return setError(error.message);
    setDayNotes((prev) => [...prev, row]);
  }

  async function updateDayNote(id, text) {
    const { error } = await supabase.from("day_notes").update({ note: text }).eq("id", id);
    if (error) return setError(error.message);
    setDayNotes((prev) => prev.map((n) => (n.id === id ? { ...n, note: text } : n)));
  }

  async function deleteDayNote(id) {
    const { error } = await supabase.from("day_notes").delete().eq("id", id);
    if (error) return setError(error.message);
    setDayNotes((prev) => prev.filter((n) => n.id !== id));
  }

  async function addType(name) {
    const n = name.trim().toLowerCase();
    if (!n || leaveTypes.includes(n)) return;
    const { error } = await supabase.from("leave_types").insert({ workspace_id: wsId, name: n });
    if (error) return setError(error.message);
    setLeaveTypes((prev) => [...prev, n].sort());
  }

  async function removeType(name) {
    const { error } = await supabase.from("leave_types").delete().eq("workspace_id", wsId).eq("name", name);
    if (error) return setError(error.message);
    setLeaveTypes((prev) => prev.filter((t) => t !== name));
    setHiddenTypes((prev) => prev.filter((t) => t !== name));
  }

  async function addHoliday(h) {
    const del = await supabase.from("holidays").delete().eq("workspace_id", wsId).eq("date", h.date);
    if (del.error) return setError(del.error.message);

    const ins = await supabase
      .from("holidays")
      .insert({ workspace_id: wsId, date: h.date, name: h.name, kind: "manual" });
    if (ins.error) return setError(ins.error.message);

    setHolidaysManual((prev) => [...prev.filter((x) => x.date !== h.date), h]);
    setHolidaysRemoved((prev) => prev.filter((d) => d !== h.date));
  }

  async function removeHoliday(date) {
    const del = await supabase
      .from("holidays")
      .delete()
      .eq("workspace_id", wsId)
      .eq("date", date)
      .eq("kind", "manual");
    if (del.error) return setError(del.error.message);
    setHolidaysManual((prev) => prev.filter((h) => h.date !== date));

    if (!holidaysRemoved.includes(date)) {
      const ins = await supabase
        .from("holidays")
        .upsert({ workspace_id: wsId, date, name: "", kind: "removed" }, { onConflict: "workspace_id,date,kind" });
      if (ins.error) return setError(ins.error.message);
      setHolidaysRemoved((prev) => [...prev, date]);
    }
  }

  async function changeCountry(v) {
    setCountry(v);
    if (v.length === 2 || v === "") {
      const { error } = await supabase.from("workspaces").update({ country: v }).eq("id", wsId);
      if (error) setError(error.message);
    }
  }

  async function archiveEmployee(id) {
    const { error } = await supabase
      .from("employees")
      .update({ archived: true, user_id: null })
      .eq("id", id);
    if (error) return setError(error.message);
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, archived: true, userId: null } : e)));
    setHiddenEmployees((prev) => prev.filter((x) => x !== id));
  }

  async function restoreEmployee(id) {
    const { error } = await supabase.from("employees").update({ archived: false }).eq("id", id);
    if (error) return setError(error.message);
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, archived: false } : e)));
  }

  async function linkEmployee(empId, email) {
    const { data, error } = await supabase.rpc("link_employee", { emp: empId, member_email: email });
    if (error) return error.message;
    setEmployees((prev) => prev.map((e) => (e.id === empId ? { ...e, userId: data } : e)));
    return null;
  }

  async function unlinkEmployee(empId) {
    const { error } = await supabase.rpc("unlink_employee", { emp: empId });
    if (error) return error.message;
    setEmployees((prev) => prev.map((e) => (e.id === empId ? { ...e, userId: null } : e)));
    return null;
  }

  async function setTypeDefault(name, value) {
    const { error } = await supabase
      .from("leave_types")
      .update({ default_days: value })
      .eq("workspace_id", wsId)
      .eq("name", name);
    if (error) return setError(error.message);
    setTypeDefaults((prev) => {
      const next = { ...prev };
      if (value === null) delete next[name];
      else next[name] = value;
      return next;
    });
  }

  async function setTypeIcon(name, icon) {
    const { error } = await supabase
      .from("leave_types")
      .update({ icon })
      .eq("workspace_id", wsId)
      .eq("name", name);
    if (error) return setError(error.message);
    setTypeIcons((prev) => ({ ...prev, [name]: icon }));
  }

  async function setAllowance(empId, type, value) {
    const emp = employees.find((e) => e.id === empId);
    const next = { ...emp.allowances };
    if (value === null) delete next[type];
    else next[type] = value;
    const { error } = await supabase.from("employees").update({ allowances: next }).eq("id", empId);
    if (error) return setError(error.message);
    setEmployees((prev) => prev.map((e) => (e.id === empId ? { ...e, allowances: next } : e)));
  }

  function limitFor(emp, type) {
    const own = emp.allowances?.[type];
    if (own != null) return own;
    return typeDefaults[type] ?? null;
  }

  async function refreshHolidays() {
    const prefix = `${year}-`;
    const toRestore = holidaysRemoved.filter((d) => d.startsWith(prefix));
    if (canEdit && toRestore.length > 0) {
      const { error } = await supabase
        .from("holidays")
        .delete()
        .eq("workspace_id", wsId)
        .eq("kind", "removed")
        .in("date", toRestore);
      if (error) return setError(error.message);
      setHolidaysRemoved((prev) => prev.filter((d) => !d.startsWith(prefix)));
    }

    const k = `${country}-${year}`;
    setHolidaysAuto((prev) => {
      const next = { ...prev };
      delete next[k];
      return next;
    });
    setRetry((r) => r + 1);
  }

  /* ----- Calendar ----- */

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function changeMonth(delta) {
    setDir(delta > 0 ? "next" : "prev");
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  }

  function onTouchStart(e) {
    const t = e.touches[0];
    setTouchStart({ x: t.clientX, y: t.clientY });
  }

  function onTouchEnd(e) {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    setTouchStart(null);
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      changeMonth(dx < 0 ? 1 : -1);
    }
  }

  function leaveOn(key) {
    if (key in holidayMap) return [];
    return leave
      .filter(
        (l) =>
          l.startDate <= key &&
          key <= l.endDate &&
          !hiddenEmployees.includes(l.employeeId) &&
          !hiddenTypes.includes(l.type)
      )
      .map((l) => ({ ...l, employee: employees.find((e) => e.id === l.employeeId) }))
      .filter((l) => l.employee && !l.employee.daysOff.includes(dayOfWeek(key)));
  }

  const activeEmployees = employees.filter((e) => !e.archived);
  const myEmployee = employees.find((e) => e.userId === userId && !e.archived);
  const canRequest = (isStaff || role === "admin") && !!myEmployee;

  const rq = useRequests({
    wsId, userId, canEdit, employees, hiddenEmployees, hiddenTypes, holidayMap,
    setLeave, setNotes, setError, setModal,
  });

  function choose(key) {
    const d = parseKey(key);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
    setPicked(key);
  }

  function pickDay(key) {
    choose(key);
              if (!hasRoom) setTab("calendar");
  }

  const renderRequests = (onClose) => (
    <Requests
      requests={rq.requests}
      employees={employees}
      leave={leave}
      holidays={holidayMap}
      limitFor={limitFor}
      userId={userId}
      isManager={canEdit}
      canRequest={canRequest}
      linked={!!myEmployee}
      onNew={() => setModal({ kind: "request", date: todayKey })}
      onApprove={(id) => rq.decide(id, true)}
      onDeny={(id, reason) => rq.decide(id, false, reason)}
      onCancel={rq.cancelRequest}
      onClose={onClose}
    />
  );

  const noteDates = new Set(dayNotes.map((n) => n.date));
  const monthName = new Date(year, month, 1).toLocaleString("default", { month: "long" });

 if (loading) return <Splash progress={90} />;

  // One calendar, used on the Calendar tab and (on desktop) inside the Dashboard
  const calendarEl = (
    <Calendar
      year={year}
      month={month}
      todayKey={todayKey}
      picked={picked}
      onChoose={choose}
      onMonth={changeMonth}
      dir={dir}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      leaveOn={leaveOn}
      pendingOn={rq.pendingOn}
      holidays={holidayMap}
      noteDates={noteDates}
      typeIcons={typeIcons}
      canEdit={canEdit}
      onYear={() => setOverview(true)}
      festive={theme.festive}
      onOpen={(key) => {
        choose(key);
                if (!hasRoom) setSelected(key);
      }}
    />
  );

      const showPanel = hasRoom && (tab === "calendar" || tab === "home");

  return (
    <div className={"app" + (isDesktop ? " desktop" : "") + (showPanel ? " with-panel" : "")}>
      {isDesktop && (
        <Sidebar
          tab={tab}
          onChange={setTab}
          showRequests={canEdit || isStaff}
          pending={rq.pendingCount}
          canEdit={canEdit}
          onTeam={() => setModal({ kind: "people" })}
          onYear={() => setOverview(true)}
          onTheme={() => setModal({ kind: "theme" })}
          themeName={theme.festive ? "Christmas" : theme.mode === "light" ? "Light Theme" : "Dark Theme"}
        />
      )}

         {theme.festive && <FestiveDecor />}

      {error && (
        <p className="preview warn toast" onClick={() => setError("")}>
          {error} (tap to dismiss)
        </p>
      )}

      {isDesktop ? (
                       <TopBar workspaceName={workspace.name} switcher={switcher} displayName={displayName} role={role} unread={rq.unread} onBell={() => setModal({ kind: "alerts" })} onUser={() => setModal({ kind: "name" })} onSignOut={onSignOut} />
      ) : (
        <AppBar name={workspace.name} unread={rq.unread} onBell={() => setModal({ kind: "alerts" })} />
      )}

      {tab === "home" && (
        <Home
          employees={employees}
          leave={leave}
          types={leaveTypes}
          holidays={holidayMap}
          todayKey={todayKey}
          limitFor={limitFor}
          pendingCount={rq.pendingCount}
                    displayName={displayName}
          isManager={canEdit}
          onRequests={() => setTab("requests")}
          picked={picked}
          onSelect={choose}
                    requests={rq.requests}
          primary={
            canRequest
              ? { label: "Request leave", run: () => setModal({ kind: "request", date: todayKey }) }
              : canEdit
              ? { label: "+ Add leave", run: () => setModal({ kind: "leave", date: todayKey }) }
              : null
          }
          onPick={pickDay}
          onSeeAll={() => setTab("calendar")}
        />
      )}

      {tab === "requests" && <div className="panel">{renderRequests(() => setTab("home"))}</div>}
      
      {tab === "notes" && canEdit && (
        <div className="panel">
          <NotesSummary
            year={year}
            onYearChange={(delta) => setYear(year + delta)}
            leave={leave}
            notes={notes}
            dayNotes={dayNotes}
            employees={employees}
            onJump={(key) => {
              choose(key);
              setTab("calendar");
            }}
                        onBack={() => setTab(isDesktop ? "home" : "profile")}
          />
        </div>
      )}

      {tab === "profile" && (
               <Profile
                         onBackupCsv={() => downloadLeaveCsv(workspace).catch((e) => setError(e.message))}
          onBackupFull={() => downloadFullBackup(workspace).catch((e) => setError(e.message))}
          displayName={displayName}
          onName={() => setModal({ kind: "name" })}
          onNotes={() => setTab("notes")}
          workspaceName={workspace.name}
          role={role}
          canEdit={canEdit}
          isOwner={isOwner}
          unread={rq.unread}
          onOpen={(kind) => setModal({ kind })}
          onYear={() => setOverview(true)}
          workspace={workspace}
        />
      )}

      {tab === "calendar" && (
        <>
          {calendarEl}

          {!canEdit && !isStaff && <p className="muted">View only</p>}
          {(isStaff || role === "admin") && !myEmployee && (
            <p className="muted">
              Your account isn't linked to a name yet. Ask a manager to link it so you can request leave.
            </p>
          )}

                    <div className="actions">
            {canEdit && (
              <button className="primary" onClick={() => setModal({ kind: "leave", date: picked })}>
                + Leave
              </button>
            )}
            {canEdit && (
              <button className="secondary" onClick={() => setModal({ kind: "person" })}>
                + Person
              </button>
            )}
            {canRequest && (
              <button className="primary" onClick={() => setModal({ kind: "request", date: picked })}>
                Request leave
              </button>
            )}
          </div>

          <div className="filter-heading">EMPLOYEES</div>
          <div className="chips">
            <button
              className={"chip" + (hiddenEmployees.length === 0 ? " active" : "")}
              onClick={() => setHiddenEmployees([])}
            >
              All
            </button>
            {activeEmployees.map((e) => (
              <button
                key={e.id}
                className={"chip" + (hiddenEmployees.includes(e.id) ? " off" : "")}
                style={{ "--c": e.color }}
                onClick={() => toggle(hiddenEmployees, setHiddenEmployees, e.id)}
              >
                <span className="chip-dot" />
                {e.name}
              </button>
            ))}
            {canEdit && (
              <button className="chip ghost" onClick={() => setModal({ kind: "people" })}>
                Manage
              </button>
            )}
          </div>

          <div className="filter-heading">LEAVE TYPES</div>
          <div className="chips">
            {hiddenTypes.length > 0 && (
              <button className="chip" onClick={() => setHiddenTypes([])}>
                All
              </button>
            )}
            {leaveTypes.map((t) => (
              <button
                key={t}
                className={"chip" + (hiddenTypes.includes(t) ? " off" : "")}
                onClick={() => toggle(hiddenTypes, setHiddenTypes, t)}
              >
                {t}
              </button>
            ))}
            {canEdit && (
              <button className="chip ghost" onClick={() => setModal({ kind: "types" })}>
                Types
              </button>
            )}
          </div>
        </>
      )}

      {showPanel && (
        <DayPanel
          picked={picked}
          holidayName={holidayMap[picked]}
          entries={leaveOn(picked)}
          waiting={rq.pendingOn(picked)}
          notes={notes}
          typeIcons={typeIcons}
          canEdit={canEdit}
          canRequest={canRequest}
          dayNotes={dayNotes.filter((n) => n.date === picked)}
          onAddNote={(text) => addDayNote(picked, text)}
          onUpdateNote={updateDayNote}
          onDeleteNote={deleteDayNote}
          onEdit={(l) => setModal({ kind: "leave", editing: l })}
          onDelete={deleteLeave}
          onAddLeave={() => setModal({ kind: "leave", date: picked })}
          onRequest={() => setModal({ kind: "request", date: picked })}
          onTeam={() => setModal({ kind: "people" })}
        />
      )}

      {!isDesktop && (
                <TabBar tab={tab === "notes" ? "profile" : tab} onChange={setTab} showRequests={canEdit || isStaff} pending={rq.pendingCount} />
      )}

      {/* Day popup */}
      {selected && !modal && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <h2>{formatDate(selected)}</h2>

            {selected in holidayMap && (
              <p className="holiday-banner">Public holiday: {holidayMap[selected]}</p>
            )}

            {leaveOn(selected).length === 0 && !(selected in holidayMap) && (
              <p className="muted">Nobody is off this day.</p>
            )}

            {leaveOn(selected).map((l) => (
              <div key={l.id} className="entry">
                <span className="swatch" style={{ background: l.employee.color }} />
                <div className="entry-body">
                  <strong>{l.employee.name}</strong>
                  <div className="muted">
                    {l.type}
                    {l.portion !== "full" && ` (${l.portion.toUpperCase()} half)`}
                  </div>
                  {canEdit && notes[l.id] && <div>{notes[l.id]}</div>}
                </div>
                {canEdit && (
                  <div className="entry-actions">
                    <button className="delete" onClick={() => setModal({ kind: "leave", editing: l })}>
                      Edit
                    </button>
                    <button className="delete" onClick={() => deleteLeave(l.id)}>Delete</button>
                  </div>
                )}
              </div>
            ))}

            {rq.pendingOn(selected).map((r) => (
              <div key={r.id} className="entry">
                <span className="swatch" style={{ background: r.employee.color, opacity: 0.5 }} />
                <div className="entry-body">
                  <strong>{r.employee.name}</strong>
                  <div className="muted">{r.type} · waiting for approval</div>
                </div>
              </div>
            ))}

            {canEdit && (
              <DayNotes
                key={selected}
                notes={dayNotes.filter((n) => n.date === selected)}
                onAdd={(text) => addDayNote(selected, text)}
                onUpdate={updateDayNote}
                onDelete={deleteDayNote}
              />
            )}

            {canRequest && (
              <button
                className="primary"
                onClick={() => setModal({ kind: "request", date: selected })}
              >
                Request leave for this day
              </button>
            )}

            {canEdit && (
              <button
                className="primary"
                onClick={() => setModal({ kind: "leave", date: selected })}
              >
                + Add leave for this day
              </button>
            )}
            <button className="close" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}

      {/* Forms and panels */}
      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            {modal.kind === "leave" && (
              <LeaveForm
                employees={activeEmployees}
                holidays={holidayMap}
                types={leaveTypes}
                defaultDate={modal.date}
                initial={modal.editing ? { ...modal.editing, note: notes[modal.editing.id] || "" } : undefined}
                onSave={(data) => {
                  if (modal.editing) updateLeave(modal.editing.id, data);
                  else addLeave(data);
                  setSelected(null);
                }}
                onClose={() => setModal(null)}
              />
            )}
            {modal.kind === "person" && (
              <PersonForm
                count={employees.length}
                initial={modal.editing}
                onSave={(data) => (modal.editing ? updateEmployee(modal.editing.id, data) : addEmployee(data))}
                onClose={() => setModal(modal.editing ? { kind: "people" } : null)}
              />
            )}
            {modal.kind === "holidays" && (
              <HolidaysPanel
                country={country}
                onCountryChange={changeCountry}
                year={year}
                status={holidayStatus}
                list={yearHolidays}
                canEdit={canEdit}
                isOwner={isOwner}
                onAdd={addHoliday}
                onRemove={removeHoliday}
                onRefresh={refreshHolidays}
                onClose={() => setModal(null)}
              />
            )}
            {modal.kind === "stats" && (
              <Stats
                employees={employees}
                leave={leave}
                holidays={holidayMap}
                year={year}
                types={leaveTypes}
                limitFor={limitFor}
                onYearChange={(delta) => setYear(year + delta)}
                onClose={() => setModal(null)}
              />
            )}
            {modal.kind === "people" && (
              <People
                workspaceId={wsId}
                isOwner={isOwner}
                employees={employees}
                leave={leave}
                onDelete={deleteEmployee}
                onLink={linkEmployee}
                onUnlink={unlinkEmployee}
                onArchive={archiveEmployee}
                onRestore={restoreEmployee}
                onClose={() => setModal(null)}
                onEdit={(e) => setModal({ kind: "person", editing: e })}
              />
            )}
            {modal.kind === "members" && (
              <Members workspaceId={wsId} onClose={() => setModal(null)} />
            )}
            {modal.kind === "types" && (
              <Types
                types={leaveTypes}
                leave={leave}
                icons={typeIcons}
                onSetIcon={setTypeIcon}
                defaults={typeDefaults}
                onAdd={addType}
                onRemove={removeType}
                onSetDefault={setTypeDefault}
                onAllowances={() => setModal({ kind: "allowances" })}
                onClose={() => setModal(null)}
              />
            )}
            {modal.kind === "allowances" && (
              <Allowances
                employees={activeEmployees}
                types={leaveTypes}
                defaults={typeDefaults}
                onSet={setAllowance}
                onClose={() => setModal({ kind: "types" })}
              />
            )}
                        {modal.kind === "name" && (
              <NameForm
                initial={savedName}
                onSave={async (n) => {
                  const err = await onSaveName(n);
                  if (err) return err;
                  setModal(null);
                  return null;
                }}
                onClose={() => setModal(null)}
              />
            )}
            {modal.kind === "theme" && (
              <Theme theme={theme} onChange={changeTheme} onClose={() => setModal(null)} />
            )}
            {modal.kind === "request" && myEmployee && (
              <LeaveForm
                mode="request"
                employees={[myEmployee]}
                holidays={holidayMap}
                types={leaveTypes}
                defaultDate={modal.date}
                onSave={rq.submitRequest}
                onClose={() => setModal(null)}
              />
            )}
            {modal.kind === "requests" && renderRequests(() => setModal(null))}
            {modal.kind === "alerts" && (
              <Notifications items={rq.notifications} onRead={rq.markRead} onClose={() => setModal(null)} />
            )}
          </div>
        </div>
      )}

      {overview && (
        <Year
          year={year}
          employees={employees}
          leaveOn={leaveOn}
          holidays={holidayMap}
          todayKey={todayKey}
          onYearChange={(delta) => setYear(year + delta)}
          onPickMonth={(m) => {
            setTab("calendar");
            setMonth(m);
            setOverview(false);
          }}
          onPickDay={(m, key) => {
            setTab("calendar");
            choose(key);
            setOverview(false);
          }}
          onClose={() => setOverview(false)}
        />
      )}
    </div>
  );
}
