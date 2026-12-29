import { supabase } from "./supabase";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

const PAGE = 1000; // Supabase returns at most this many rows per request

async function fetchAll(table, wsId, orderBy) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .eq("workspace_id", wsId)
      .order(orderBy)
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

async function collect(workspace) {
  const id = workspace.id;
  const [employees, leave, leave_notes, day_notes, leave_types, holidays, leave_requests, members] =
    await Promise.all([
      fetchAll("employees", id, "id"),
      fetchAll("leave", id, "id"),
      fetchAll("leave_notes", id, "leave_id"),
      fetchAll("day_notes", id, "id"),
      fetchAll("leave_types", id, "name"),
      fetchAll("holidays", id, "date"),
      fetchAll("leave_requests", id, "id"),
      supabase.rpc("list_members", { ws: id }).then(({ data, error }) => {
        if (error) throw new Error(`members: ${error.message}`);
        return data;
      }),
    ]);
  return { employees, leave, leave_notes, day_notes, leave_types, holidays, leave_requests, members };
}

async function save(filename, text, type) {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: filename,
      data: text,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    try {
      await Share.share({ title: filename, files: [uri] });
    } catch (e) {
      if (!/cancel/i.test(e.message)) throw e; // closing the menu is fine
    }
    return;
  }

  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const fileName = (workspace, ext) => {
  const name = workspace.name.replace(/[^a-z0-9]+/gi, "-");
  const day = new Date().toLocaleDateString("en-CA"); // 2026-12-23
  return `LeaveQuest-${name}-${day}.${ext}`;
};

// Quote each cell, and stop spreadsheets treating typed text as a formula
const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

// Readable list of leave, opens in Excel
export async function downloadLeaveCsv(workspace) {
  const d = await collect(workspace);
  const names = Object.fromEntries(d.employees.map((e) => [e.id, e.name]));
  const notes = Object.fromEntries(d.leave_notes.map((n) => [n.leave_id, n.note]));
  const rows = [
    ["Name", "Type", "From", "To", "Portion", "Note"],
    ...d.leave
      .sort((a, b) => a.start_date.localeCompare(b.start_date))
      .map((l) => [names[l.employee_id], l.type, l.start_date, l.end_date, l.portion, notes[l.id]]),
  ];
  const csv = "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  await save(fileName(workspace, "csv"), csv, "text/csv;charset=utf-8");
}

// Everything, for rebuilding the data if something goes wrong
export async function downloadFullBackup(workspace) {
  const data = await collect(workspace);
  const body = { exported_at: new Date().toISOString(), workspace, ...data };
  await save(fileName(workspace, "json"), JSON.stringify(body, null, 2), "application/json");
}