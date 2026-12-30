import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./talent-pipeline.css";

const STAGES = { new: "New", shortlisting: "Shortlisting", sent: "Sent", placed: "Placed", closed: "Closed" };

export default function TalentPipeline() {
  const [briefs, setBriefs] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("talent_briefs")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        setBriefs(data || []);
      });
  }, []);

  const move = async (id, status) => {
    const { error: err } = await supabase.from("talent_briefs").update({ status }).eq("id", id);
    if (err) return setError(err.message);
    setError("");
    setBriefs((list) => list.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  if (!briefs) return <p className="muted">Loading...</p>;

  return (
    <>
      {error && <div className="notice bad" role="alert">{error}</div>}
      <div className="tp-board">
        {Object.entries(STAGES).map(([key, label]) => {
          const list = briefs.filter((b) => b.status === key);
          return (
            <section className="tp-col" key={key}>
              <h2>{label} <span>{list.length}</span></h2>
              {list.map((b) => (
                <article className="tp-card" key={b.id}>
                  <strong>{b.role}</strong>
                  <span>{b.name}, <a href={`mailto:${b.email}?subject=${encodeURIComponent(`Re: ${b.role}`)}`}>{b.email}</a></span>
                  <span>{new Date(b.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                  <details>
                    <summary>Brief</summary>
                    <p>Skills: {b.skills}</p>
                    <p>Budget: {b.budget || "Not given"}</p>
                    <p>Deadline: {b.deadline || "Not given"}</p>
                    <p>Location: {b.location || "Not given"}</p>
                    <p className="tp-long">{b.success}</p>
                  </details>
                  <label>
                    Stage
                    <select value={b.status} onChange={(e) => move(b.id, e.target.value)}>
                      {Object.entries(STAGES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </label>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
