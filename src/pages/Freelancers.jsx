import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Avatar from "../components/Avatar";
import { CATEGORIES, CATEGORY_LABEL } from "../data/categories";
import "./freelancers.css";

const SORTED = [...CATEGORIES].sort((a, b) => a.label.localeCompare(b.label));

export default function Freelancers() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Category and search text live in the page address, so results can be bookmarked.
  const [params, setParams] = useSearchParams();
  const rawCat = params.get("category") || "";
  const cat = Object.prototype.hasOwnProperty.call(CATEGORY_LABEL, rawCat) ? rawCat : "";
  const q = params.get("q") || "";

  const setParam = (key, value) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });

  useEffect(() => {
    supabase
      .from("profiles")
      .select("id,full_name,headline,skills,country,avatar_path,category")
      .eq("role", "freelancer")
      .not("headline", "is", null)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setPeople(data);
        setLoading(false);
      });
  }, []);

  const counts = {};
  people.forEach((p) => {
    if (p.category) counts[p.category] = (counts[p.category] || 0) + 1;
  });

  const shown = people.filter(
    (p) =>
      (!cat || p.category === cat) &&
      [p.full_name, p.headline, (p.skills || []).join(" "), p.country, CATEGORY_LABEL[p.category]]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );

  const clearFilters = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("category");
      next.delete("q");
      return next;
    }, { replace: true });

  const chips = [{ value: "", label: "All" }, ...SORTED];

  return (
    <section className="section">
      <div className="container">
        <h1>Find a freelancer</h1>
        <p className="lead">Browse skilled professionals across many fields.</p>

        <div className="filters" role="group" aria-label="Filter by category">
          {chips.map((c) => (
            <button
              type="button"
              key={c.value}
              className={"chip" + (cat === c.value ? " chip-on" : "")}
              aria-pressed={cat === c.value}
              onClick={() => setParam("category", c.value)}
            >
              {c.label}
              {!loading && <span className="chip-count">{c.value ? counts[c.value] || 0 : people.length}</span>}
            </button>
          ))}
        </div>

        <input
          className="search"
          aria-label="Search freelancers"
          placeholder="Search by name, skill or country"
          value={q}
          onChange={(e) => setParam("q", e.target.value)}
        />
        {error && <div className="notice bad">{error}</div>}
        {loading ? (
          <p>Loading...</p>
        ) : shown.length === 0 ? (
          <div className="muted">
            {cat || q.trim() ? (
              <>
                <p>
                  No freelancers match
                  {cat ? ` in ${CATEGORY_LABEL[cat]}` : ""}
                  {q.trim() ? ` for "${q.trim()}"` : ""} yet.
                </p>
                <button type="button" className="chip" onClick={clearFilters}>
                  Show all freelancers
                </button>
              </>
            ) : (
              <p>No freelancers to show yet.</p>
            )}
          </div>
        ) : (
          <>
            <p className="muted" aria-live="polite">
              Showing {shown.length} {shown.length === 1 ? "freelancer" : "freelancers"}
              {cat ? ` in ${CATEGORY_LABEL[cat]}` : ""}
            </p>
            <div className="grid fl-grid">
              {shown.map((p) => (
                <article className="card fl-card" key={p.id}>
                  <div className="card-head">
                    <Avatar path={p.avatar_path} name={p.full_name} size={56} />
                    <div>
                      <h3>{p.full_name || "Freelancer"}</h3>
                      {p.country && <span className="muted">{p.country}</span>}
                    </div>
                  </div>
                  <p className="fl-headline">{p.headline}</p>
                  {p.category && <p className="muted">{CATEGORY_LABEL[p.category]}</p>}
                  {p.skills?.length > 0 && (
                    <div>
                      {p.skills.slice(0, 5).map((s, i) => (
                        <span className="skill" key={i}>{s}</span>
                      ))}
                    </div>
                  )}
                  <Link className="btn btn-outline fl-link" to={`/freelancers/${p.id}`}>View profile</Link>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
