import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export default function AdminPage() {
  const [plans, setPlans] = useState([]);
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");

  async function load() {
    const [p, u] = await Promise.all([
      supabase.rpc("admin_list_plans"),
      supabase.rpc("admin_list_users"),
    ]);
    const failed = p.error || u.error;
    if (failed) return setMessage(failed.message);
    setPlans(p.data);
    setUsers(u.data);
  }

  useEffect(() => { load(); }, []);

  async function run(name, args) {
    const { error } = await supabase.rpc(name, args);
    setMessage(error ? error.message : "Done.");
    load();
  }

  function changePlan(r) {
    const next = r.plan === "free" ? "standard" : "free";
    if (window.confirm(`Change ${r.name} to ${next}?`)) run("admin_set_plan", { ws: r.id, new_plan: next });
  }

  function deleteBusiness(r) {
    const typed = window.prompt(`This permanently deletes ${r.name} and all its records. Type the business name to confirm.`);
    if (typed === r.name) run("admin_delete_business", { ws: r.id });
  }

  function deleteUser(u) {
    const typed = window.prompt(`Permanently delete ${u.email}? Type DELETE to confirm.`);
    if (typed === "DELETE") run("admin_delete_user", { target: u.id });
  }

  return (
    <div className="app">
      <p><a className="link" href="/">‹ Back to Leave Hub</a></p>
      <h1>Owner console</h1>
      {message && <p className="preview" role="status">{message}</p>}
      {plans.length === 0 && users.length === 0 && !message && <p>Nothing to show for this account.</p>}

      <div className="card">
        <strong>Businesses ({plans.length})</strong>
        {plans.map((r) => (
          <div key={r.id} className="entry">
            <div className="entry-body">
              <strong>{r.name}</strong>
              <div>{r.owner_email}</div>
              <div>
                {r.staff} employees · {r.plan}
                {r.plan === "standard" && ` · US$${(r.staff * 1.25).toFixed(2)}/month`}
              </div>
              <button className="link" onClick={() => changePlan(r)}>
                {r.plan === "free" ? "Upgrade" : "Set to free"}
              </button>
            </div>
            <button className="delete" onClick={() => deleteBusiness(r)}>Delete</button>
          </div>
        ))}
      </div>

      <div className="card">
        <strong>Accounts ({users.length})</strong>
        {users.map((u) => (
          <div key={u.id} className="entry">
            <div className="entry-body">
              <div>{u.email}</div>
              <div>{Number(u.owns) > 0 ? `Owns ${u.owns}` : "No business owned"}</div>
            </div>
            <button className="delete" onClick={() => deleteUser(u)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
