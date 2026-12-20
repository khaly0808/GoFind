import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";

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
    <section className="section">
      <div className="container narrow">
        <h1>Post an opportunity</h1>
        <form onSubmit={submit} className="form">
          <label>
            Company / organisation
            <input name="company_name" value={form.company_name} onChange={update} required maxLength={150} />
          </label>
          <label>
            Job title
            <input name="title" value={form.title} onChange={update} required minLength={3} maxLength={150} />
          </label>
          <label>
            Type
            <select name="job_type" value={form.job_type} onChange={update}>
              <option value="full_time">Full-time</option>
              <option value="part_time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </label>
          <label>
            Location
            <input
              name="location"
              value={form.location}
              onChange={update}
              required
              maxLength={150}
              placeholder="e.g. Lagos, Nigeria"
            />
          </label>
          <label className="check">
            <input type="checkbox" name="is_remote" checked={form.is_remote} onChange={update} />
            Remote friendly
          </label>
          <label>
            Description
            <textarea name="description" value={form.description} onChange={update} required rows={8} maxLength={5000} />
          </label>
          <button className="btn" disabled={busy}>{busy ? "Submitting..." : "Submit for approval"}</button>
          {error && <div className="notice bad">{error}</div>}
        </form>
      </div>
    </section>
  );
}
