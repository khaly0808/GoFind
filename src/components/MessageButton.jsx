import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { authState } from "../lib/authState";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

// Employers and clients can message freelancers and job seekers.
// Clients and job seekers can message an employer (pass toEmployer on job pages).
export default function MessageButton({ freelancerId, toEmployer = false }) {
  const { session, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!session) {
    return (
      <p className="muted">
        <Link to="/login" state={authState(location)}>Log in</Link> or <Link to="/signup" state={authState(location)}>create an account</Link> to
        message {toEmployer ? "the employer" : "this freelancer"}.
      </p>
    );
  }
  if (session.user.id === freelancerId) return null;

  const role = profile?.role;
  const canMessage =
    role === "employer" ||
    role === "client" ||
    (role === "jobseeker" && toEmployer);
  if (!canMessage) return null;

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

  const placeholder =
  role === "employer"
    ? "Introduce your organisation and outline the position."
    : role === "jobseeker"
    ? "Introduce yourself and state the position of interest."
    : "Outline your project objectives, budget and timeline.";

  return (
    <form className="gfm-start" onSubmit={send}>
      <label htmlFor="gfm-first">Your message</label>
      <textarea
        id="gfm-first"
        rows={4}
        maxLength={2000}
        required
        autoFocus
        placeholder={placeholder}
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