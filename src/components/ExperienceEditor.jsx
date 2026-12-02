import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const MAX_ENTRIES = 10;

export default function ExperienceEditor({ userId, isPublic = true }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    role_title: "",
    company: "",
    start_year: "",
    end_year: "",
    description: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const load = async () => {
    const { data } = await supabase
      .from("experience")
      .select("*")
      .eq("freelancer_id", userId)
      .order("start_year", { ascending: false });
    setItems(data || []);
  };

  useEffect(() => {
    load();
  }, [userId]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    setError("");
    if (items.length >= MAX_ENTRIES) {
      setError(`You can add up to ${MAX_ENTRIES} entries. Delete one to add another.`);
      return;
    }
    const start = Number(form.start_year);
    const end = form.end_year ? Number(form.end_year) : null;
    if (end !== null && end < start) {
      setError("The end year cannot be before the start year.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("experience").insert({
      freelancer_id: userId,
      role_title: form.role_title.trim(),
      company: form.company.trim(),
      start_year: start,
      end_year: end,
      description: form.description.trim() || null,
    });
    if (error) setError(error.message);
    else {
      setForm({ role_title: "", company: "", start_year: "", end_year: "", description: "" });
      await load();
    }
    setBusy(false);
  };

  const remove = async (id) => {
    const { error } = await supabase.from("experience").delete().eq("id", id);
    if (error) setError(error.message);
    else load();
  };

  return (
    <div className="editor">
      <h2>Your professional experience</h2>
     <p className="muted">
  This works as your résumé on GoFind.{" "}
  {isPublic ? "It is public on your profile." : "Only employers you apply to can see it."}{" "}
  You can add up to {MAX_ENTRIES} entries.
</p>

      <form onSubmit={add} className="form">
        <label>
          Role
          <input name="role_title" value={form.role_title} onChange={update} required minLength={2} maxLength={100} placeholder="e.g. Graphic designer" />
        </label>
        <label>
          Company or client
          <input name="company" value={form.company} onChange={update} required maxLength={100} />
        </label>
        <label>
          Start year
          <input name="start_year" type="number" min="1970" max="2100" value={form.start_year} onChange={update} required placeholder="2022" />
        </label>
        <label>
          End year (leave empty if you still work there)
          <input name="end_year" type="number" min="1970" max="2100" value={form.end_year} onChange={update} placeholder="2025" />
        </label>
        <label>
          What you did (optional)
          <textarea name="description" value={form.description} onChange={update} rows={3} maxLength={600} />
        </label>
        <button className="btn" disabled={busy}>{busy ? "Adding..." : "Add experience"}</button>
        {error && <div className="notice bad">{error}</div>}
      </form>

      <div className="list">
        {items.map((x) => (
          <div className="card" key={x.id}>
            <h3>{x.role_title}</h3>
            <p className="muted">
              {x.company} · {x.start_year} to {x.end_year || "present"}
            </p>
            {x.description && <p>{x.description}</p>}
            {confirmId === x.id ? (
  <div className="confirm" role="alert">
    <span>Delete this entry? This cannot be undone.</span>
    <div className="confirm-actions">
      <button
        className="link-btn danger"
        onClick={() => {
          setConfirmId(null);
          remove(x.id);
        }}
      >
        Yes, delete
      </button>
      <button className="link-btn" onClick={() => setConfirmId(null)}>Cancel</button>
    </div>
  </div>
) : (
  <button className="link-btn" onClick={() => setConfirmId(x.id)}>Delete</button>
)}
          </div>
        ))}
      </div>
    </div>
  );
}