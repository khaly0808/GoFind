import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

export default function AlertsToggle() {
  const { profile } = useAuth();
  const [on, setOn] = useState(true);
  const [error, setError] = useState("");
  const [asked, setAsked] = useState(false);
  const { session } = useAuth();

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

  const askDelete = async () => {
    if (!window.confirm("Ask GoFind to delete your account and information? We will contact you to confirm.")) return;
    const res = await supabase.from("enquiries").insert({
      name: profile.full_name || "Member",
      email: session.user.email,
      topic: "General",
      message: `ACCOUNT DELETION REQUEST\nAccount ID: ${profile.id}`,
    });
    if (res.error) setError("Your request was not sent. Please use the Contact page.");
    else setAsked(true);
  };

  return (
    <div className="container" style={{ paddingBottom: 32 }}>
      <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600 }}>
        <input type="checkbox" checked={on} onChange={change} style={{ width: 18, height: 18 }} />
        Email me about new messages and applications
      </label>
      <p style={{ marginTop: 16 }}>
        {asked ? "Deletion request received. We will email you to confirm." : (
          <button type="button" className="link-btn" onClick={askDelete}>Request account deletion</button>
        )}
      </p>
      {error && <p className="notice bad" role="alert">{error}</p>}
    </div>
  );
}
