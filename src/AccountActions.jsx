import { useState } from "react";
import { supabase } from "./supabase";

export default function AccountActions({ workspace, isOwner }) {
  const [open, setOpen] = useState(null);
  const [members, setMembers] = useState([]);
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function show(kind) {
    setOpen(kind);
    setValue("");
    setMessage("");
    if (kind !== "transfer") return;

    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase.rpc("list_members", { ws: workspace.id });
    if (error) return setMessage(error.message);
    const others = data.filter((m) => m.user_id !== auth.user.id);
    setMembers(others);
    if (others.length === 0) setMessage("Add another member first.");
  }

  async function transfer() {
    setBusy(true);
    const { error } = await supabase.rpc("transfer_ownership", {
      ws: workspace.id,
      new_owner: value,
    });
    if (error) {
      setMessage(error.message);
      return setBusy(false);
    }
    window.location.reload();
  }

    async function renameBusiness() {
    setBusy(true);
    const { data, error } = await supabase
      .from("workspaces")
      .update({ name: value.trim() })
      .eq("id", workspace.id)
      .select("id");
    if (error || !data?.length) {
      setMessage(error?.message ?? "The name was not changed.");
      return setBusy(false);
    }
    window.location.reload();
  }

  async function deleteBusiness() {
    setBusy(true);
    const { data, error } = await supabase
      .from("workspaces")
      .delete()
      .eq("id", workspace.id)
      .select("id");
    if (error || !data?.length) {
      setMessage(error?.message ?? "The business was not deleted.");
      return setBusy(false);
    }
    window.location.reload();
  }

  async function deleteAccount() {
    setBusy(true);
    const { error } = await supabase.functions.invoke("delete-account", {
      body: { confirm: "DELETE" },
    });
    if (error) {
      const body = await error.context?.json?.().catch(() => null);
      setMessage(body?.error ?? "Could not delete your account.");
      return setBusy(false);
    }
    await supabase.auth.signOut({ scope: "local" });
    window.location.reload();
  }

  return (
    <div className="card">
      <strong>Account</strong>

      {isOwner && (
        <>          
        <p><button className="link" onClick={() => show("rename")}>Rename business</button></p>
          <p><button className="link" onClick={() => show("transfer")}>Transfer ownership</button></p>
          <p><button className="link" onClick={() => show("business")}>Delete business</button></p>
        </>
      )}
      <p><button className="link" onClick={() => show("account")}>Delete my account</button></p>
      {open === "rename" && (
        <>
          <p>New name for {workspace.name}:</p>
          <input value={value} maxLength={60} onChange={(e) => setValue(e.target.value)} />
          <button disabled={busy || !value.trim()} onClick={renameBusiness}>Save name</button>
        </>
      )}
      {open === "transfer" && (
        <>
          <p>The new owner takes control of {workspace.name}. You become an admin.</p>
          <select value={value} onChange={(e) => setValue(e.target.value)}>
            <option value="">Choose a member</option>
            {members.map((m) => (
              <option key={m.user_id} value={m.user_id}>{m.email} ({m.role})</option>
            ))}
          </select>
          <button disabled={busy || !value} onClick={transfer}>Transfer</button>
        </>
      )}

      {open === "business" && (
        <>
          <p>This permanently deletes {workspace.name} and all its records, for everyone. Download a backup first. Type the business name to confirm.</p>
          <input value={value} onChange={(e) => setValue(e.target.value)} />
          <button disabled={busy || value !== workspace.name} onClick={deleteBusiness}>Delete business</button>
        </>
      )}

      {open === "account" && (
        <>
          <p>This permanently deletes your login. Work records stay with the business. Type DELETE to confirm.</p>
          <input value={value} onChange={(e) => setValue(e.target.value)} autoCapitalize="characters" />
          <button disabled={busy || value !== "DELETE"} onClick={deleteAccount}>Delete account</button>
        </>
      )}

      {open && <p><button className="link" onClick={() => setOpen(null)}>Cancel</button></p>}
      {message && <p role="alert">{message}</p>}
    </div>
  );
}