import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import { SITE_CONTACT } from "../data/siteContact";
import "./request-talent.css";

const EMPTY = { name: "", email: "", role: "", skills: "", budget: "", deadline: "", location: "", success: "", website: "" };

export default function RequestTalent() {
  const { session, profile } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");

  // Signed-in visitors don't need to retype who they are.
  const name = form.name || profile?.full_name || "";
  const email = form.email || session?.user?.email || "";

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.website) return setStatus("sent"); // bot trap: send nothing
    setStatus("sending");
    const { error } = await supabase.from("talent_briefs").insert({
      name: name.trim(),
      email: email.trim(),
      role: form.role.trim(),
      skills: form.skills.trim(),
      budget: form.budget.trim() || null,
      deadline: form.deadline.trim() || null,
      location: form.location.trim() || null,
      success: form.success.trim(),
    });
    if (!error) return setStatus("sent");
    console.error(error);
    setErrorMsg(
      error.message.includes("Too many")
        ? error.message
        : "Your brief was not sent. Check your connection and try again.",
    );
    setStatus("error");
  };

  const field = (key, label, props = {}) => (
    <label>
      {label}
      <input name={key} value={form[key]} onChange={update} maxLength={150} {...props} />
    </label>
  );

  return (
    <>
      <section className="rt-hero">
        <div className="container">
          <span className="rt-kicker">Talent brief</span>
          <h1>Tell us who you need</h1>
          <p>A few details so we can shortlist properly.</p>
        </div>
      </section>

      <section className="rt-body">
        <div className="container rt-card">
          {status === "sent" ? (
            <div className="rt-sent" role="status">
              <h2>Brief received</h2>
              <p>Thank you. We will reply to the email address you gave us.</p>
              <button type="button" className="btn btn-outline" onClick={() => { setForm(EMPTY); setStatus("idle"); }}>
                Send another brief
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="rt-form">
              <div className="rt-row">
                {field("name", "Your name", { value: name, required: true, maxLength: 100, autoComplete: "name" })}
                {field("email", "Work email", { value: email, required: true, type: "email", maxLength: 200, autoComplete: "email" })}
              </div>
              <div className="rt-row">
                {field("role", "Role or project", { required: true, placeholder: "e.g. Web developer" })}
                {field("skills", "Key skills", { required: true, placeholder: "e.g. React, Figma", maxLength: 300 })}
              </div>
              <div className="rt-row rt-row-3">
                {field("budget", "Budget (optional)")}
                {field("deadline", "Deadline (optional)")}
                {field("location", "Location (optional)", { placeholder: "Remote or city" })}
              </div>
              <label>
                What does success look like?
                <textarea name="success" value={form.success} onChange={update} required minLength={5} maxLength={2000} rows={5} />
              </label>
              <div className="rt-trap" aria-hidden="true">
                <label>
                  Leave this field empty
                  <input name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <div>
                <button className="btn" disabled={status === "sending"}>
                  {status === "sending" ? "Sending..." : "Send brief"}
                </button>
              </div>
              {status === "error" && <div className="notice bad" role="alert">{errorMsg}</div>}
              <p className="rt-note">
                {SITE_CONTACT.responseTime ? `${SITE_CONTACT.responseTime}. ` : "We reply by email. "}
                We only use your details to handle your request. See our <Link to="/privacy">Privacy Policy</Link>.
              </p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
