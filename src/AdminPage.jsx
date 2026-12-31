import { useEffect, useState } from "react";
import { supabase } from "./supabase";

const css = `
.adm { min-height: 100vh; display: grid; grid-template-columns: 220px 1fr; background: #100c09; color: #f3ebe5; font-family: system-ui, sans-serif; }
.adm aside { border-right: 1px solid #3a2a20; padding: 20px 12px; display: flex; flex-direction: column; gap: 4px; }
.adm aside h2 { display: flex; align-items: center; gap: 8px; margin: 0 8px 20px; font-size: 1.15rem; }
.adm button, .adm a, .adm input, .adm select { font: inherit; color: inherit; }
.adm aside button, .adm aside a { background: none; border: 0; border-radius: 8px; padding: 10px 12px; text-align: left; text-decoration: none; cursor: pointer; }
.adm aside button.on { background: #2b201a; }
.adm aside a { margin-top: auto; }
.adm main { padding: 20px; min-width: 0; }
.adm-top { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 18px; }
.adm-top h1 { margin: 0 auto 0 0; font-size: 1.6rem; }
.adm input, .adm select { background: #17120f; border: 1px solid #46322a; border-radius: 8px; padding: 9px 12px; }
.adm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin-bottom: 8px; }
.adm-stats > div { background: #17120f; border: 1px solid #3a2a20; border-radius: 12px; padding: 14px; }
.adm-stats strong { display: block; font-size: 1.5rem; }
.adm-panels { display: grid; gap: 18px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); align-items: start; }
.adm section { background: #17120f; border: 1px solid #3a2a20; border-radius: 14px; }
.adm section h3 { margin: 0; padding: 16px 18px; }
.adm-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding: 14px 18px; border-top: 1px solid #3a2a20; }
.adm-row > div { flex: 1; min-width: 180px; overflow-wrap: anywhere; }
.adm small { display: block; color: #ab998e; }
.adm-row button { border: 1px solid #46322a; border-radius: 8px; padding: 7px 12px; background: none; cursor: pointer; }
.adm-row button.plan { background: #3a2415; color: #f0a550; border-color: #6a4020; }
.adm-row button.del { color: #f87171; }
@media (max-width: 700px) {
  .adm { grid-template-columns: 1fr; }
  .adm aside { flex-direction: row; flex-wrap: wrap; border-right: 0; border-bottom: 1px solid #3a2a20; }
  .adm aside h2 { width: 100%; margin-bottom: 8px; }
  .adm aside a { margin: 0; }
}
`;

export default function AdminPage() {
  const [plans, setPlans] = useState([]);
  const [users, setUsers] = useState([]);
  const [log, setLog] = useState([]);
  const [message, setMessage] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  async function load() {
    const [p, u] = await Promise.all([
      supabase.rpc("admin_list_plans"),
      supabase.rpc("admin_list_users"),
    ]);
    setLoaded(true);
    const failed = p.error || u.error;
    if (failed) return setMessage(failed.message);
    setPlans(p.data);
    setUsers(u.data);
    const l = await supabase.rpc("admin_list_log");
    if (!l.error) setLog(l.data);
  }

  useEffect(() => { load(); }, []);

  async function run(name, args) {
    const { error } = await supabase.rpc(name, args);
    setMessage(error ? error.message : "Done.");
    load();
  }

  function changePlan(r, next) {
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

  if (!loaded) return null;
  if (!message && users.length === 0) {
    return <div className="app"><h2>Page not found</h2><a className="link" href="/">Back to Leave Hub</a></div>;
  }

  const q = query.trim().toLowerCase();
  const shownPlans = plans.filter(
    (r) => (filter === "all" || r.plan === filter) && `${r.name} ${r.owner_email}`.toLowerCase().includes(q)
  );
  const shownUsers = users.filter((u) => u.email.toLowerCase().includes(q));

  const count = (plan) => plans.filter((r) => r.plan === plan).length;
  const totals = [
    ["Businesses", plans.length],
    ["Accounts", users.length],
    ["Employees", plans.reduce((sum, r) => sum + Number(r.staff), 0)],
    ["Free", count("free")],
    ["Paid", plans.filter((r) => !["free", "complimentary"].includes(r.plan)).length],
    ["Complimentary", count("complimentary")],
  ];
  const date = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Never");

  return (
    <div className="adm">
      <style>{css}</style>
      <aside>
        <h2><img src="/icon-192.png" alt="" width="30" height="30" />Leave Hub</h2>
        {["overview", "businesses", "accounts", "activity"].map((v) => (
          <button key={v} className={view === v ? "on" : ""} onClick={() => setView(v)}>
            {v[0].toUpperCase() + v.slice(1)}
          </button>
        ))}
        <a href="/">‹ Back to app</a>
      </aside>

      <main>
        <div className="adm-top">
          <h1>Owner Console</h1>
          <input placeholder="Search names or emails" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Filter by plan" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All plans</option>
            <option value="free">Free (5)</option>
            <option value="starter">Starter (10)</option>
            <option value="growth">Growth (20)</option>
            <option value="business">Business (50)</option>
            <option value="enterprise">Enterprise (51+)</option>
            <option value="complimentary">Complimentary</option>
          </select>
        </div>
        {message && <p role="status">{message}</p>}
        {view === "overview" && (
          <>
            <div className="adm-stats">
              {totals.map(([label, value]) => (
                <div key={label}><strong>{value}</strong><small>{label}</small></div>
              ))}
            </div>
          </>
        )}

        <div className="adm-panels">
          {view === "activity" && (
            <section>
              <h3>Activity (latest 100)</h3>
              {log.length === 0 && <div className="adm-row">Nothing recorded yet.</div>}
              {log.map((l) => (
                <div key={l.id} className="adm-row">
                  <div>
                    <strong>{l.action}</strong>: {l.target}
                    <small>{new Date(l.happened_at).toLocaleString("en-GB")} · {l.actor}</small>
                  </div>
                </div>
              ))}
            </section>
          )}
          {(view === "overview" || view === "businesses") && (
            <section>
              <h3>Businesses ({shownPlans.length})</h3>
              {shownPlans.map((r) => (
                <div key={r.id} className="adm-row">
                  <div>
                    <strong>{r.name}</strong>
                    <small>{r.owner_email}</small>
                    <small>
                      {r.staff} employees · {r.plan}
                    </small>
                  </div>
                  <select aria-label={`Plan for ${r.name}`} value={r.plan} onChange={(e) => changePlan(r, e.target.value)}>
                    <option value="free">Free (5)</option>
                    <option value="starter">Starter (10)</option>
                    <option value="growth">Growth (20)</option>
                    <option value="business">Business (50)</option>
                    <option value="enterprise">Enterprise (51+)</option>
                    <option value="complimentary">Complimentary</option>
                  </select>
                  <button className="del" onClick={() => deleteBusiness(r)}>Delete</button>
                </div>
              ))}
            </section>
          )}
          {(view === "overview" || view === "accounts") && (
            <section>
              <h3>Accounts ({shownUsers.length})</h3>
              {shownUsers.map((u) => (
                <div key={u.id} className="adm-row">
                  <div>
                    {u.email}
                    <small>{Number(u.owns) > 0 ? `Owns ${u.owns}` : "No business owned"}</small>
                    <small>Joined {date(u.created_at)} · Last sign-in {date(u.last_sign_in_at)}</small>
                  </div>
                  <button className="del" onClick={() => deleteUser(u)}>Delete</button>
                </div>
              ))}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}