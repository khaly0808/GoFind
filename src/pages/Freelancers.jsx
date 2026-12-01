import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Avatar from "../components/Avatar";
import { CATEGORIES, CATEGORY_LABEL } from "../data/categories";

export default function Freelancers() {
  const [people, setPeople] = useState([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const shown = people.filter(
    (p) =>
      (!cat || p.category === cat) &&
      [p.full_name, p.headline, (p.skills || []).join(" "), p.country, CATEGORY_LABEL[p.category]]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );

  return (
    <section className="section">
      <div className="container">
        <h1>Find a freelancer</h1>
        <p className="lead">Browse skilled professionals across many fields.</p>

        <div className="filters">
          <button className={"chip" + (cat === "" ? " chip-on" : "")} onClick={() => setCat("")}>
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              className={"chip" + (cat === c.value ? " chip-on" : "")}
              onClick={() => setCat(c.value)}
            >
              {c.label}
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
          <p className="muted">No freelancers to show yet.</p>
        ) : (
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
        )}
      </div>
    </section>
  );
}