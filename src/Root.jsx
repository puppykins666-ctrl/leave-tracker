import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import Auth from "./Auth";
import App from "./App";
import Workspace from "./Workspace";
import ResetPassword from "./ResetPassword";
import Waiting from "./Waiting";

export default function Root() {
  const [session, setSession] = useState(undefined); // undefined = still checking
  const [memberships, setMemberships] = useState(null); // null = loading
  const [currentId, setCurrentId] = useState(() => localStorage.getItem("lt-workspace"));
  const [creating, setCreating] = useState(false);
  const [loadError, setLoadError] = useState("");
    const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
        const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function loadMemberships(userId) {
    const { data, error } = await supabase
      .from("members")
      .select("role, workspaces(id, name, country)")
      .eq("user_id", userId);
    if (error) setLoadError(error.message);
    else setMemberships(data);
  }

  const userId = session?.user?.id;
  useEffect(() => {
    if (userId) loadMemberships(userId);
    else setMemberships(null);
  }, [userId]);

  async function afterCreate(id) {
    localStorage.setItem("lt-workspace", id);
    setCurrentId(id);
    await loadMemberships(userId);
    setCreating(false);
  }

  function switchTo(id) {
    localStorage.setItem("lt-workspace", id);
    setCurrentId(id);
  }

  if (session === undefined) return null;
  if (!session) return <Auth />;
    if (recovering) return <ResetPassword onDone={() => setRecovering(false)} />;
  if (loadError) return <div className="app"><p className="preview warn">{loadError}</p></div>;
  if (memberships === null) return <div className="app"><p className="muted">Loading...</p></div>;

    if (creating) {
    return (
      <Workspace
        email={session.user.email}
        onCreated={afterCreate}
        onCancel={() => setCreating(false)}
        onSignOut={() => supabase.auth.signOut()}
      />
    );
  }

  if (memberships.length === 0) {
    return (
      <Waiting
        email={session.user.email}
        onRefresh={() => loadMemberships(userId)}
        onCreate={() => setCreating(true)}
        onSignOut={() => supabase.auth.signOut()}
      />
    );
  }

  const current = memberships.find((m) => m.workspaces.id === currentId) || memberships[0];

  return (
    <>
      <div className="account-bar">
        <select
          className="ws-select"
          value={current.workspaces.id}
          onChange={(e) => (e.target.value === "new" ? setCreating(true) : switchTo(e.target.value))}
        >
          {memberships.map((m) => (
            <option key={m.workspaces.id} value={m.workspaces.id}>
              {m.workspaces.name} ({m.role})
            </option>
          ))}
          <option value="new">+ New business</option>
        </select>
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
            <App key={current.workspaces.id} workspace={current.workspaces} role={current.role} userId={session.user.id} />
    </>
  );
}