import { useState } from "react";
import { supabase } from "../lib/supabase";
import StateField from "./StateField";

export default function EditJob({ job }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState({
    title: job.title || "", description: job.description || "",
    city: job.city || "", state: job.state || "", country: job.country || "Nigeria",
    work_mode: job.work_mode || (job.is_remote ? "remote" : "onsite"),
    pay: job.pay_range || "", transport: job.transport_support || "",
  });
  if (!["pending", "approved"].includes(job.status)) return null;
  const update = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const field = (label, name, props) => (
    <label>
      {label}
      <input name={name} value={f[name]} onChange={update} {...props} />
    </label>
  );

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const args = Object.fromEntries(Object.entries(f).map(([k, v]) => [`p_${k}`, v]));
    const res = await supabase.rpc("update_my_job", { p_job: job.id, ...args });
    if (res.error) {
      setError(res.error.message);
      setBusy(false);
    } else window.location.reload();
  };

  if (!open)
    return (
      <p>
        <button type="button" className="btn btn-outline" onClick={() => setOpen(true)}>Edit post</button>
      </p>
    );
  return (
    <form className="form card" onSubmit={save} style={{ marginTop: 20 }}>
      <p className="muted">Saving sends this post back for approval. It is hidden from the public until then.</p>
      {field("Title", "title", { required: true, maxLength: 120 })}
      <label>
        Description
        <textarea name="description" rows={8} value={f.description} onChange={update} required maxLength={5000} />
      </label>
      {field("Country", "country", { required: true, maxLength: 60 })}
      <label>
        State or region
        <StateField name="state" country={f.country} value={f.state} onChange={update} />
      </label>
      {field("City", "city", { required: true, maxLength: 60 })}
      <label>
        Work arrangement
        <select name="work_mode" value={f.work_mode} onChange={update}>
          <option value="onsite">On-site</option>
          <option value="hybrid">Hybrid</option>
          <option value="remote">Remote</option>
        </select>
      </label>
      {field("Pay range (optional)", "pay", { maxLength: 80 })}
      {field("Transport support (optional)", "transport", { maxLength: 80 })}
      {error && <div className="notice bad" role="alert">{error}</div>}
      <button className="btn" disabled={busy}>{busy ? "Saving..." : "Save and send for approval"}</button>
      <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
    </form>
  );
}
