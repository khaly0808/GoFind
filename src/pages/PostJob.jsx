import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import "./post-job.css";

const TYPES = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };

export default function PostJob() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    company_name: "",
    title: "",
    description: "",
    job_type: "full_time",
    location: "",
    is_remote: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const location = form.location.trim();
    if (!location) {
      setError("Please add a location, such as a city and country. For remote roles, add where the company is based.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("jobs").insert({
      employer_id: session.user.id,
      company_name: form.company_name.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      job_type: form.job_type,
      location,
      is_remote: form.is_remote,
    });
    if (error) {
      setError(
        error.message.includes("jobs_location_required")
          ? "Please add a location before submitting."
          : error.message,
      );
      setBusy(false);
    } else {
      navigate("/dashboard?posted=1");
    }
  };

  return (
    <div className="pj">
      <header className="pj-hero">
        <div className="container">
          <h1>Post an opportunity</h1>
          <p>Tell us about the role. We review every post before it goes live.</p>
        </div>
      </header>

      <div className="container pj-layout">
        <form onSubmit={submit} className="pj-form">
          <fieldset>
            <legend>The role</legend>
            <label>
              Company / organisation
              <input name="company_name" value={form.company_name} onChange={update} required maxLength={150} />
            </label>
            <label>
              Job title
              <input name="title" value={form.title} onChange={update} required minLength={3} maxLength={150} placeholder="e.g. Front desk attendant" />
            </label>
            <div className="pj-types" role="radiogroup" aria-label="Job type">
              {Object.entries(TYPES).map(([value, label]) => (
                <label key={value} className={form.job_type === value ? "is-on" : ""}>
                  <input type="radio" name="job_type" value={value} checked={form.job_type === value} onChange={update} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Location</legend>
            <label>
              City and country
              <input name="location" value={form.location} onChange={update} required maxLength={150} placeholder="e.g. Lagos, Nigeria" />
            </label>
            <label className="pj-check">
              <input type="checkbox" name="is_remote" checked={form.is_remote} onChange={update} />
              Remote friendly
            </label>
          </fieldset>

          <fieldset>
            <legend>Description</legend>
            <label>
              Responsibilities, requirements and how you work
              <textarea name="description" value={form.description} onChange={update} required rows={10} maxLength={5000} />
            </label>
            <small className="pj-count">{form.description.length} / 5000</small>
          </fieldset>

          {error && <div className="notice bad" role="alert">{error}</div>}
          <button className="btn" disabled={busy}>{busy ? "Submitting..." : "Submit for approval"}</button>
        </form>

        <aside className="pj-side">
          <div className="pj-preview">
            <h2>Preview</h2>
            <h3>{form.title || "Job title"}</h3>
            <p>{form.company_name || "Company name"}</p>
            <p className="pj-excerpt">{form.description || "Your description will appear here."}</p>
            <div className="pj-tags">
              <span>{TYPES[form.job_type]}</span>
              <span>{form.location || "Location"}</span>
              {form.is_remote && <span>Remote</span>}
            </div>
          </div>
          <div className="pj-tips">
            <h2>A strong post</h2>
            <ul>
              <li>Uses a clear, specific job title.</li>
              <li>Lists the main duties and must-have skills.</li>
              <li>Says how and by when you expect people to work.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
