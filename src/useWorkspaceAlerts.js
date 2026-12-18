import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";

// Counts, for every business the user belongs to:
//   unread  = unread alerts for this user
//   pending = requests waiting for a decision (owners/admins only)
// Returns { [workspaceId]: { unread, pending } }
export default function useWorkspaceAlerts(userId, memberships) {
  const [counts, setCounts] = useState({});

  const load = useCallback(async () => {
    if (!userId || !memberships || memberships.length < 2) return;

    const managed = memberships
      .filter((m) => m.role === "owner" || m.role === "admin")
      .map((m) => m.workspaces.id);

    const [nf, rq] = await Promise.all([
      supabase.from("notifications").select("workspace_id").eq("user_id", userId).eq("is_read", false),
      managed.length > 0
        ? supabase.from("leave_requests").select("workspace_id").eq("status", "pending").in("workspace_id", managed)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (nf.error || rq.error) return; // keep the last good numbers

    const next = {};
    const bump = (id, field) => {
      if (!next[id]) next[id] = { unread: 0, pending: 0 };
      next[id][field] += 1;
    };
    nf.data.forEach((r) => bump(r.workspace_id, "unread"));
    rq.data.forEach((r) => bump(r.workspace_id, "pending"));
    setCounts(next);
  }, [userId, memberships]);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  return counts;
}