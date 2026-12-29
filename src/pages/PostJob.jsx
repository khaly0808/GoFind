import StateField from "../components/StateField";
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
    city: "",
    state: "",
    country: "Nigeria",
    work_mode: "onsite",
    pay_range: "",
    address: "",
    transport_support: "",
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
    const location = [form.city, form.state, form.country].map((v) => v.trim()).filter(Boolean).join(", ");
    if (!location) {
      setError("Please add a city and country. For remote roles, add where the company is based.");
      return;
    }
    setBusy(true);
    const { data: created, error } = await supabase.from("jobs").insert({
      employer_id: session.user.id,
      company_name: form.company_name.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      job_type: form.job_type,
      location,
      is_remote: form.work_mode === "remote",
      work_mode: form.work_mode,
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
      pay_range: form.pay_range.trim() || null,
      transport_support: form.transport_support.trim() || null,
    }).select("id").single();
    if (error) {
      setError(
        error.message.includes("jobs_location_required")
          ? "Please add a location before submitting."
          : error.message,
      );
      setBusy(false);
    } else {
      const address = form.address.trim();
      if (address && form.work_mode !== "remote") {
        const saved = await supabase.from("job_addresses").insert({ job_id: created.id, address });
        if (saved.error) window.alert("Your post was submitted, but the workplace address was not saved.");
      }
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
              City
              <input name="city" value={form.city} onChange={update} required maxLength={80} placeholder="e.g. Ikeja" />
            </label>
            <label>
              State or region
              <StateField name="state" country={form.country} value={form.state} onChange={update} />
            </label>
            <label>
              Country
              <input name="country" value={form.country} onChange={update} required maxLength={80} placeholder="e.g. Nigeria" />
            </label>
            <label>
              Work arrangement
              <select name="work_mode" value={form.work_mode} onChange={update}>
                <option value="onsite">On-site</option>
                <option value="hybrid">Hybrid</option>
                <option value="remote">Remote</option>
              </select>
            </label>
            {form.work_mode !== "remote" && (
              <label>
                Workplace address (optional)
                <input name="address" value={form.address} onChange={update} maxLength={200} />
                <small>Shown only to applicants you accept.</small>
              </label>
            )}
            <label>
              Pay range (optional)
              <input name="pay_range" value={form.pay_range} onChange={update} maxLength={80} placeholder="e.g. NGN 150,000 to 200,000 a month" />
            </label>
            <label>
              Transport support (optional)
              <input name="transport_support" value={form.transport_support} onChange={update} maxLength={80} placeholder="e.g. Monthly transport allowance" />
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
              <span>{[form.city, form.country].filter(Boolean).join(", ") || "Location"}</span>
              {form.work_mode !== "onsite" && <span>{form.work_mode === "remote" ? "Remote" : "Hybrid"}</span>}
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
