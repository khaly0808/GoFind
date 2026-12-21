import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import { SITE_CONTACT } from "../data/siteContact";
import "./contact.css";

const TOPICS = [
  "General",
  "Freelance services",
  "Job opportunities",
  "Contract jobs",
  "Internships",
];

const EMPTY = { name: "", email: "", topic: "General", message: "", website: "" };
const MAX_MESSAGE = 2000;

export default function Contact() {
  const { session, profile } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");

  // Signed-in visitors don't need to retype who they are.
  useEffect(() => {
    setForm((f) => ({
      ...f,
      name: f.name || profile?.full_name || "",
      email: f.email || session?.user?.email || "",
    }));
  }, [session, profile]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.website) {
      // a bot filled the hidden field: pretend it worked, send nothing
      setStatus("sent");
      return;
    }
    setStatus("sending");
    setErrorMsg("");
    const { error } = await supabase.from("enquiries").insert({
      name: form.name.trim(),
      email: form.email.trim(),
      topic: form.topic,
      message: form.message.trim(),
    });
    if (error) {
      console.error(error);
      const limited =
        error.message.includes("Too many") ||
        error.message.includes("a lot of enquiries");
      setErrorMsg(
        limited
          ? error.message
          : "Your enquiry was not sent. Check your connection and try again.",
      );
      setStatus("error");
    } else {
      setStatus("sent");
    }
  };

  const sendAnother = () => {
    setForm({
      ...EMPTY,
      name: profile?.full_name || "",
      email: session?.user?.email || "",
    });
    setStatus("idle");
  };

  const c = SITE_CONTACT;
  const whatsappHref = c.whatsapp ? `https://wa.me/${c.whatsapp.replace(/\D/g, "")}` : "";

  return (
    <>
      <section className="ct-hero">
        <div className="container">
          <h1>Get in touch</h1>
          <p className="lead">
            Questions about jobs, freelancers or our services? Send us a message
            and a real person will reply by email.
          </p>
        </div>
      </section>

      <section className="ct-body">
        <div className="container ct-grid">
          {/* Form */}
          <div className="ct-card ct-form-card">
            {status === "sent" ? (
              <div className="ct-sent" role="status">
                <span className="ct-sent-icon" aria-hidden="true"><CheckIcon /></span>
                <h2>Enquiry received</h2>
                <p>
                  Thank you. We will reply to the email address you gave us
                  {c.responseTime ? `. ${c.responseTime}.` : " as soon as we can."}
                </p>
                <button type="button" className="btn btn-outline" onClick={sendAnother}>
                  Send another enquiry
                </button>
              </div>
            ) : (
              <>
                <h2 className="ct-form-title">Send an enquiry</h2>
                <form onSubmit={submit} className="form ct-form">
                  <div className="ct-row">
                    <label>
                      Your name
                      <input
                        name="name"
                        value={form.name}
                        onChange={update}
                        required
                        maxLength={100}
                        autoComplete="name"
                      />
                    </label>
                    <label>
                      Email
                      <input
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={update}
                        required
                        maxLength={200}
                        autoComplete="email"
                      />
                    </label>
                  </div>

                  <label>
                    What is this about?
                    <select name="topic" value={form.topic} onChange={update}>
                      {TOPICS.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Message
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={update}
                      required
                      minLength={5}
                      maxLength={MAX_MESSAGE}
                      rows={6}
                      placeholder="Tell us what you need, and include any details that help us reply properly."
                    />
                    <span className="ct-count" aria-live="polite">
                      {form.message.length} / {MAX_MESSAGE}
                    </span>
                  </label>

                  {/* trap field: real people never see or fill this */}
                  <div className="ct-trap" aria-hidden="true">
                    <label>
                      Leave this field empty
                      <input
                        name="website"
                        value={form.website}
                        onChange={update}
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </label>
                  </div>

                  <button className="btn ct-submit" disabled={status === "sending"}>
                    {status === "sending" ? "Sending..." : "Send enquiry"}
                  </button>

                  {status === "error" && (
                    <div className="notice bad" role="alert">{errorMsg}</div>
                  )}

                  <p className="ct-privacy">
                    We only use your details to reply to this enquiry. See our{" "}
                    <Link to="/privacy">Privacy Policy</Link>.
                  </p>
                </form>
              </>
            )}
          </div>

          {/* Contact details */}
          <aside className="ct-panel" aria-label="Contact details">
            <h2>Reach us directly</h2>
            <ul className="ct-list">
              {c.email && (
                <li>
                  <span className="ct-ico" aria-hidden="true"><MailIcon /></span>
                  <div>
                    <span className="ct-label">Email</span>
                    <a href={`mailto:${c.email}`}>{c.email}</a>
                  </div>
                </li>
              )}
              {c.phone && (
                <li>
                  <span className="ct-ico" aria-hidden="true"><PhoneIcon /></span>
                  <div>
                    <span className="ct-label">Phone</span>
                    <a href={`tel:${c.phone}`}>{c.phoneDisplay || c.phone}</a>
                  </div>
                </li>
              )}
              {c.location && (
                <li>
                  <span className="ct-ico" aria-hidden="true"><PinIcon /></span>
                  <div>
                    <span className="ct-label">Location</span>
                    <span>{c.location}</span>
                  </div>
                </li>
              )}
              {c.hours && (
                <li>
                  <span className="ct-ico" aria-hidden="true"><ClockIcon /></span>
                  <div>
                    <span className="ct-label">Hours</span>
                    <span>{c.hours}</span>
                  </div>
                </li>
              )}
            </ul>

            {whatsappHref && (
              <a className="ct-whatsapp" href={whatsappHref} target="_blank" rel="noreferrer">
                Chat on WhatsApp
              </a>
            )}

            {c.responseTime && <p className="ct-note">{c.responseTime}.</p>}

            <div className="ct-links">
              <span className="ct-label">Looking for something specific?</span>
              <Link to="/jobs">Browse opportunities</Link>
              <Link to="/freelancers">Find a freelancer</Link>
              <Link to="/services">See our services</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function svgProps() {
  return {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
}
function MailIcon() {
  return (
    <svg {...svgProps()}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg {...svgProps()}>
      <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg {...svgProps()}>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg {...svgProps()}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg {...svgProps()} width="28" height="28" strokeWidth={2.2}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}
