import { useEffect, useRef } from "react";

export default function useBackButton({ tab, setTab, modal, setModal, selected, setSelected, overview, setOverview }) {
  // How many "steps back" the screen is away from Home
  const nested = modal && (modal.kind === "allowances" || (modal.kind === "person" && modal.editing));
  const depth =
    (tab === "home" ? 0 : tab === "notes" ? 2 : 1) +
    (selected ? 1 : 0) +
    (overview ? 1 : 0) +
    (modal ? (nested ? 2 : 1) : 0);

  const pushed = useRef(0);
  const ignore = useRef(false);
  const goBack = useRef(null);

  goBack.current = () => {
    if (modal) {
      if (modal.kind === "allowances") setModal({ kind: "types" });
      else if (modal.kind === "person" && modal.editing) setModal({ kind: "people" });
      else setModal(null);
    } else if (overview) setOverview(false);
    else if (selected) setSelected(null);
    else if (tab === "notes") setTab("profile");
    else if (tab !== "home") setTab("home");
  };

  // Keep the browser's history in step with the screen
  useEffect(() => {
    if (ignore.current) return;
    if (depth > pushed.current) {
      for (let i = pushed.current; i < depth; i++) window.history.pushState({ LeaveQuest: i + 1 }, "");
    } else if (depth < pushed.current) {
      ignore.current = true; // closed with an on-screen button
      window.history.go(depth - pushed.current);
    }
    pushed.current = depth;
  }, [depth]);

  useEffect(() => {
    function onPop() {
      if (ignore.current) {
        ignore.current = false;
        return;
      }
      if (pushed.current === 0) return;
      pushed.current -= 1;
      goBack.current();
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
}