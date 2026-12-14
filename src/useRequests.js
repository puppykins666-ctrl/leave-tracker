import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { dayOfWeek } from "./helpers";

const toRequest = (r) => ({
  id: r.id,
  employeeId: r.employee_id,
  type: r.type,
  startDate: r.start_date,
  endDate: r.end_date,
  portion: r.portion,
  note: r.note,
  status: r.status,
  decisionNote: r.decision_note,
  createdAt: r.created_at,
    requestedBy: r.requested_by,
});

export default function useRequests({
  wsId, userId, canEdit, employees, hiddenEmployees, hiddenTypes, holidayMap,
  setLeave, setNotes, setError, setModal,
}) {
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Also reloads leave, because approving a request creates a leave entry
  async function refresh() {
    const [rq, nf, lv, nt] = await Promise.all([
      supabase.from("leave_requests").select("*").eq("workspace_id", wsId).order("created_at", { ascending: false }),
      supabase.from("notifications").select("*").eq("workspace_id", wsId).eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
      supabase.from("leave").select("*").eq("workspace_id", wsId),
      canEdit
        ? supabase.from("leave_notes").select("leave_id, note").eq("workspace_id", wsId)
        : Promise.resolve({ data: null }),
    ]);

    if (rq.error) return setError(rq.error.message);
    setRequests(rq.data.map(toRequest));
    if (!nf.error) setNotifications(nf.data);
    if (!lv.error) {
      setLeave(
        lv.data.map((r) => ({
          id: r.id,
          employeeId: r.employee_id,
          type: r.type,
          startDate: r.start_date,
          endDate: r.end_date,
          portion: r.portion,
        }))
      );
    }
    if (nt.data) setNotes(Object.fromEntries(nt.data.map((n) => [n.leave_id, n.note])));
  }

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 60000); // checks again every minute
    return () => clearInterval(t);
  }, [wsId, userId, canEdit]);

  async function submitRequest(data) {
    const { error } = await supabase.from("leave_requests").insert({
      workspace_id: wsId,
      employee_id: data.employeeId,
      type: data.type,
      start_date: data.startDate,
      end_date: data.endDate,
      portion: data.portion,
      note: data.note,
    });
    if (error) return setError(error.message);
    setModal({ kind: "requests" });
    refresh();
  }

  async function decide(id, approve, reason = "") {
    const { error } = await supabase.rpc("decide_request", { req: id, approve, reason });
    if (error) setError(error.message);
    refresh();
  }

  async function cancelRequest(id) {
    const { error } = await supabase.rpc("cancel_request", { req: id });
    if (error) setError(error.message);
    refresh();
  }

  async function markRead(ids) {
    if (ids.length === 0) return;
    const { error } = await supabase.from("notifications").update({ is_read: true }).in("id", ids);
    if (error) return setError(error.message);
    setNotifications((prev) => prev.map((n) => (ids.includes(n.id) ? { ...n, is_read: true } : n)));
  }

  // Pending requests covering a date (managers see all, staff see their own)
  function pendingOn(key) {
    if (key in holidayMap) return [];
    return requests
      .filter(
        (r) =>
          r.status === "pending" &&
          r.startDate <= key &&
          key <= r.endDate &&
          !hiddenEmployees.includes(r.employeeId) &&
          !hiddenTypes.includes(r.type)
      )
      .map((r) => ({ ...r, employee: employees.find((e) => e.id === r.employeeId) }))
      .filter((r) => r.employee && !r.employee.daysOff.includes(dayOfWeek(key)));
  }

  return {
    requests,
    notifications,
    pendingCount: requests.filter((r) => r.status === "pending").length,
    unread: notifications.filter((n) => !n.is_read).length,
    submitRequest,
    decide,
    cancelRequest,
    markRead,
    pendingOn,
  };
}