import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// The database refuses messages and calls while either person has blocked the other.
export default function BlockButton({ otherId, otherName }) {
  const [blocked, setBlocked] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let off = false;
    setBlocked(null);
    supabase.from("blocks").select("blocked_id").eq("blocked_id", otherId).then(({ data, error }) => {
      if (!off && !error) setBlocked(data.length > 0);
    });
    return () => {
      off = true;
    };
  }, [otherId]);

  const toggle = async () => {
    const name = otherName || "this member";
    if (!blocked && !window.confirm(`Block ${name}? Neither of you will be able to message or call the other.`)) return;
    setBusy(true);
    const { error } = blocked
      ? await supabase.from("blocks").delete().eq("blocked_id", otherId)
      : await supabase.from("blocks").insert({ blocked_id: otherId });
    setBusy(false);
    if (error) window.alert("That did not work. Please try again.");
    else setBlocked(!blocked);
  };

  if (blocked === null) return null;
  return (
    <button type="button" className="btn btn-outline ms-small" onClick={toggle} disabled={busy}>
      {blocked ? "Unblock" : "Block"}
    </button>
  );
}
