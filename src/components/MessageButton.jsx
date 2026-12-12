import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

// Shown on a freelancer's profile. Only employers and clients can start a conversation.
export default function MessageButton({ freelancerId }) {
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!session) {
    return (
      <p className="muted">
        <Link to="/login">Log in</Link> or <Link to="/signup">create an account</Link> to
        message this freelancer.
      </p>
    );
  }
  if (session.user.id === freelancerId) return null;
  if (profile?.role !== "employer" && profile?.role !== "client") return null;

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    setError("");
    const { data, error } = await supabase.rpc("start_conversation", {
      other_id: freelancerId,
      first_message: body,
    });
    setBusy(false);
    if (error) {
      setError("Your message could not be sent. Please try again.");
      return;
    }
    navigate(`/messages/${data}`);
  }

  if (!open) {
    return (
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        Message
      </button>
    );
  }

  return (
    <form className="gfm-start" onSubmit={send}>
      <label htmlFor="gfm-first">Your message</label>
      <textarea
        id="gfm-first"
        rows={4}
        maxLength={2000}
        required
        autoFocus
        placeholder={
  profile.role === "employer"
    ? "Introduce your company and describe the role you're hiring for"
    : "Describe your project, your budget and when you need it"
}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error && <div className="notice bad">{error}</div>}
      <div className="gfm-start-actions">
        <button type="submit" className="btn" disabled={busy || !text.trim()}>
          {busy ? "Sending..." : "Send message"}
        </button>
        <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
      <p className="muted" style={{ margin: 0, fontSize: 13 }}>
        For safety, messages on GoFind can be reviewed by our team.
      </p>
    </form>
  );
}
