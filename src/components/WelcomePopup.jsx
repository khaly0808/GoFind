import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

const KEY_SEEN = "gofind_popup_seen"; // time it was last closed
const KEY_DONE = "gofind_popup_done"; // set once someone has subscribed
const REPEAT_AFTER_DAYS = 7;

// Example content for the preview card (clearly labelled "Sample" on screen)
const SAMPLE = {
  work: [
    { title: "Marketing internship", meta: "Remote", tag: "Internship" },
    { title: "Content writer", meta: "Flexible hours", tag: "Contract" },
    { title: "Project coordinator", meta: "Hybrid", tag: "Full-time" },
  ],
  hire: [
    { title: "UI designer", meta: "Design and Creative", tag: "Freelancer" },
    { title: "Content creator", meta: "Content Creation", tag: "Freelancer" },
    { title: "Project manager", meta: "Project Management", tag: "Freelancer" },
  ],
};

function Check() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 6.2l2.4 2.4 4.6-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function WelcomePopup() {
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", interest: "work" });
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const emailRef = useRef(null);

  // Show once, a few seconds after the page opens, and never to logged-in people
  useEffect(() => {
    if (session) return;
    let hide = false;
    try {
      const done = localStorage.getItem(KEY_DONE) === "1";
      const seen = Number(localStorage.getItem(KEY_SEEN) || 0);
      const recent = seen && Date.now() - seen < REPEAT_AFTER_DAYS * 86400000;
      hide = done || recent;
    } catch {}
    if (hide) return;
    const t = setTimeout(() => setOpen(true), 6000);
    return () => clearTimeout(t);
  }, [session]);

  function close() {
    setOpen(false);
    try { localStorage.setItem(KEY_SEEN, String(Date.now())); } catch {}
  }

  // While open: Escape closes, the page behind does not scroll, email box gets focus
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    emailRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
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
    try { localStorage.setItem(KEY_DONE, "1"); } catch {}
  }

  if (!open) return null;

  const done = status === "done";
  const hiring = form.interest === "hire";

  return (
    <div className="gfp-overlay" onClick={close}>
      <div
        className={"gfp-modal" + (done ? " gfp-modal--done" : "")}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gfp-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="gfp-x" onClick={close} aria-label="Close">
          &times;
        </button>

        {done ? (
          <div className="gfp-done">
            <div className="gfp-done-icon">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <path d="M6.5 14.5l5 5 10-11" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 id="gfp-title">Thank you for subscribing</h2>
            <p>
              {hiring
                ? "You will receive updates on new freelancers and talent available to hire."
                : "You will receive updates on new jobs, contracts and internships."}
            </p>
            <Link to={hiring ? "/freelancers" : "/jobs"} className="btn btn-arrow" onClick={close}>
              {hiring ? "Browse freelancers" : "Browse opportunities"}
            </Link>
          </div>
        ) : (
          <>
            <div className="gfp-aside">
              <div className="gfp-brandrow">
                <span className="gfp-logo"><img src="/logo.png" alt="" /></span>
                <span className="gfp-brandname">GoFind</span>
              </div>
              <h2 id="gfp-title">Never miss a new opportunity</h2>
              <p className="gfp-sub">
                Join the GoFind mailing list and get relevant updates in your inbox.
              </p>

              <div className="gfp-digest" aria-hidden="true">
                <div className="gfp-digest-head">
                  <span>{hiring ? "Talent you could hire" : "Opportunities for you"}</span>
                  <em>Sample</em>
                </div>
                {SAMPLE[hiring ? "hire" : "work"].map((r) => (
                  <div className="gfp-row" key={r.title}>
                    <span className="gfp-dot">{r.title[0]}</span>
                    <span className="gfp-row-text">
                      <strong>{r.title}</strong>
                      <small>{r.meta}</small>
                    </span>
                    <span className="gfp-tag">{r.tag}</span>
                  </div>
                ))}
              </div>

              <p className="gfp-foot">
                <span className="gfp-check"><Check /></span>
                Free to join. Relevant updates only.
              </p>
            </div>

            <div className="gfp-main">
              <p className="gfp-lead">Choose what interests you</p>

              <div className="gfp-seg" role="radiogroup" aria-label="What are you here for?">
                <button
                  type="button"
                  role="radio"
                  aria-checked={!hiring}
                  onClick={() => setForm({ ...form, interest: "work" })}
                >
                  I am looking for work
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={hiring}
                  onClick={() => setForm({ ...form, interest: "hire" })}
                >
                  I want to hire talent
                </button>
              </div>

              <form onSubmit={submit} className="gfp-form">
                <div className="gfp-field">
                  <label htmlFor="gfp-name">Full name (optional)</label>
                  <input
                    id="gfp-name"
                    autoComplete="name"
                    maxLength={100}
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="gfp-field">
                  <label htmlFor="gfp-email">Email address</label>
                  <input
                    id="gfp-email"
                    ref={emailRef}
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                {status === "error" && (
                  <p className="gfp-error" role="alert">
                    We could not complete your subscription. Please check your details and try again.
                  </p>
                )}
                <button
                  type="submit"
                  className="btn btn-arrow gfp-submit"
                  disabled={status === "sending"}
                >
                  {status === "sending" ? "Subscribing..." : "Subscribe for updates"}
                </button>
              </form>

              <p className="gfp-fine">
                By subscribing you agree to our{" "}
                <Link to="/privacy" onClick={close}>Privacy Policy</Link>. You can
                unsubscribe at any time by{" "}
                <Link to="/contact" onClick={close}>contacting us</Link>.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
