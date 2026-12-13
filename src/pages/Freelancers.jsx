import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Avatar from "../components/Avatar";
import { CATEGORIES, CATEGORY_LABEL } from "../data/categories";

export default function Freelancers() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Both the category and the search text live in the page address, for
  // example /freelancers?category=design-creative&q=react, so results can
  // be linked to and bookmarked.
  const [params, setParams] = useSearchParams();
  const rawCat = params.get("category") || "";
  const cat = Object.prototype.hasOwnProperty.call(CATEGORY_LABEL, rawCat) ? rawCat : "";
  const q = params.get("q") || "";

  const setCat = (value) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set("category", value);
      else next.delete("category");
      return next;
    }, { replace: true });

  const setQ = (value) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set("q", value);
      else next.delete("q");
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

  // How many freelancers are in each category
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

  const filtering = Boolean(cat || q.trim());
  const clearFilters = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("category");
      next.delete("q");
      return next;
    }, { replace: true });

  return (
    <section className="section">
      <div className="container">
        <h1>Find a freelancer</h1>
        <p className="lead">Browse skilled professionals across many fields.</p>

        <div className="filters" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={"chip" + (cat === "" ? " chip-on" : "")}
            aria-pressed={cat === ""}
            onClick={() => setCat("")}
          >
            All
            {!loading && <span className="chip-count">{people.length}</span>}
          </button>
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c.value}
              className={"chip" + (cat === c.value ? " chip-on" : "")}
              aria-pressed={cat === c.value}
              onClick={() => setCat(c.value)}
            >
              {c.label}
              {!loading && <span className="chip-count">{counts[c.value] || 0}</span>}
            </button>
          ))}
        </div>

        <input
          className="search"
          placeholder="Search by name, skill or country"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {error && <div className="notice bad">{error}</div>}
        {loading ? (
          <p>Loading...</p>
        ) : shown.length === 0 ? (
          <div className="muted">
            {filtering ? (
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
            <div className="grid">
              {shown.map((p) => (
                <div className="card" key={p.id}>
                  <div className="card-head">
                    <Avatar path={p.avatar_path} name={p.full_name} size={52} />
                    <h3>
                      <Link to={`/freelancers/${p.id}`}>{p.full_name || "Freelancer"}</Link>
                    </h3>
                  </div>
                  {p.category && (
                    <p style={{ margin: "0 0 8px" }}>
                      <span className="skill">{CATEGORY_LABEL[p.category]}</span>
                    </p>
                  )}
                  <p>{p.headline}</p>
                  {p.country && <p className="muted">{p.country}</p>}
                  {p.skills?.length > 0 && (
                    <p className="muted">{p.skills.join(" · ")}</p>
                  )}
                  <Link to={`/freelancers/${p.id}`}>View profile and work →</Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}