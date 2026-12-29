import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import Auth from "./Auth";
import App from "./App";
import Workspace from "./Workspace";
import ResetPassword from "./ResetPassword";
import Waiting from "./Waiting";
import WorkspaceSwitcher from "./WorkspaceSwitcher";
import useWorkspaceAlerts from "./useWorkspaceAlerts";
import useIsDesktop from "./useIsDesktop";
import Splash from "./Splash";
import UpdateBanner from "./UpdateBanner";
import AdminPage from "./AdminPage";

export default function Root() {
  const [session, setSession] = useState(undefined); // undefined = still checking
  const [memberships, setMemberships] = useState(null); // null = loading
  const [currentId, setCurrentId] = useState(() => localStorage.getItem("lt-workspace"));
  const [creating, setCreating] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const isDesktop = useIsDesktop();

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

  // Your own display name (ignored quietly if the table isn't there yet)
  useEffect(() => {
    if (!userId) {
      setDisplayName("");
      return;
    }
    supabase
      .from("profiles")
      .select("display_name")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error && data) setDisplayName(data.display_name || "");
      });
  }, [userId]);

  // Alerts and pending requests across every business (must run before any early return)
  const counts = useWorkspaceAlerts(userId, memberships);

  async function saveName(name) {
    const { error } = await supabase
      .from("profiles")
      .upsert({ user_id: userId, display_name: name }, { onConflict: "user_id" });
    if (error) return error.message;
    setDisplayName(name);
    return null;
  }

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

  if (session === undefined) return <Splash progress={30} />;
    if (!session) return (
    <>
      <Auth />
      <p style={{ textAlign: "center", textTransform: "none" }} className="muted">
  By using LeaveQuest you agree to the <a href="/terms.html">Terms of Use</a>.{" "}
  <a href="/privacy.html">Privacy notice</a>
</p>
    </>
  );
  if (recovering) return <ResetPassword onDone={() => setRecovering(false)} />;
  if (window.location.pathname === "/admin") return <AdminPage />;
  if (loadError) return <div className="app"><p className="preview warn">{loadError}</p></div>;
  if (memberships === null) return <Splash progress={60} />;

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
  const shownName = displayName || (session.user.email || "").split("@")[0];

  const switcher = (
    <WorkspaceSwitcher
      memberships={memberships}
      currentId={current.workspaces.id}
      counts={counts}
      onSwitch={switchTo}
      onNew={() => setCreating(true)}
    />
  );

  return (
    <><UpdateBanner />
      {!isDesktop && (
        <div className="account-bar">
          {switcher}
          <button onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      )}
      <App
        key={current.workspaces.id}
        workspace={current.workspaces}
        role={current.role}
        userId={session.user.id}
        switcher={isDesktop ? switcher : null}
        onSignOut={() => supabase.auth.signOut()}
        displayName={shownName}
        savedName={displayName}
        onSaveName={saveName}
      />
    </>
  );
}