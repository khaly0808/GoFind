import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

export default function AlertsToggle() {
  const { profile } = useAuth();
  const [on, setOn] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (profile) setOn(profile.email_alerts !== false);
  }, [profile]);

  if (!profile) return null;
  const change = async (e) => {
    const next = e.target.checked;
    setOn(next);
    setError("");
    const res = await supabase.from("profiles").update({ email_alerts: next }).eq("id", profile.id);
    if (res.error) {
      setOn(!next);
      setError("That was not saved. Please try again.");
    }
  };

  return (
    <div className="container" style={{ paddingBottom: 32 }}>
      <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600 }}>
        <input type="checkbox" checked={on} onChange={change} style={{ width: 18, height: 18 }} />
        Email me about new messages and applications
      </label>
      {error && <p className="notice bad" role="alert">{error}</p>}
    </div>
  );
}
