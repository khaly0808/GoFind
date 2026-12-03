import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

const KEY = "gofind_popup_seen";

export default function WelcomePopup() {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", interest: "work" });
  const [status, setStatus] = useState("idle"); // idle | sending | done | error

  // Show once, a few seconds after the page opens, and never to logged-in people
  useEffect(() => {
    if (session) return;
    let seen = false;
    try { seen = localStorage.getItem(KEY) === "1"; } catch {}
    if (seen) return;
    const t = setTimeout(() => setOpen(true), 6000);
    return () => clearTimeout(t);
  }, [session]);

  function close() {
    setOpen(false);
    try { localStorage.setItem(KEY, "1"); } catch {}
  }

  // Close with the Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    setStatus("sending");
    const { error } = await supabase.from("subscribers").insert({
      email: form.email.trim().toLowerCase(),
      name: form.name.trim() || null,
      interest: form.interest,
      source: "popup",
    });
    // 23505 means this email is already subscribed, which we treat as success
    if (error && error.code !== "23505") {
      setStatus("error");
      return;
    }
    setStatus("done");
    try { localStorage.setItem(KEY, "1"); } catch {}
  }

  if (!open) return null;

  return (
    <div className="gf-overlay" onClick={close}>
      <div
        className="gf-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gf-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="gf-modal-x" onClick={close} aria-label="Close">&times;</button>

        {status === "done" ? (
          <>
            <h2 id="gf-modal-title">You are in!</h2>
            <p>Thanks for joining. We will keep you posted on new opportunities.</p>
            <button className="btn" onClick={close}>Continue</button>
          </>
        ) : (
          <>
            <h2 id="gf-modal-title">Welcome to GoFind</h2>
            <p>Leave your details and we will keep you posted on new jobs, internships and talent.</p>
            <form onSubmit={submit} className="gf-modal-form">
              <input
                placeholder="Your name (optional)"
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="email"
                required
                maxLength={254}
                placeholder="Your email address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <select
                value={form.interest}
                onChange={(e) => setForm({ ...form, interest: e.target.value })}
              >
                <option value="work">I am looking for work</option>
                <option value="hire">I am looking to hire</option>
              </select>
              <button type="submit" className="btn" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Keep me updated"}
              </button>
              {status === "error" && (
                <p className="gf-news-msg">Something went wrong. Please try again.</p>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
}
