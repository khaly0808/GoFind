import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Avatar from "../components/Avatar";
import { CATEGORY_LABEL } from "../data/categories";

const TYPES = [
  { value: "", label: "All" },
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];
const LABEL = Object.fromEntries(TYPES.map((t) => [t.value, t.label]));

export default function Jobs() {
  const [type, setType] = useState("");
  const [jobs, setJobs] = useState([]);
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";

  useEffect(() => {
    setLoading(true);
    const term = q.trim().replace(/[,%_]/g, " ").trim();

    let jobQuery = supabase
      .from("jobs")
      .select("id,title,company_name,job_type,location,is_remote,description,created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (type) jobQuery = jobQuery.eq("job_type", type);
    if (term) {
      jobQuery = jobQuery.or(
        `title.ilike.%${term}%,company_name.ilike.%${term}%,description.ilike.%${term}%`
      );
    }

    // When there's a search term, also check for freelancers that match it,
    // since a term like a skill may describe a person rather than a job.
    const peoplePromise = term
      ? supabase
          .from("profiles")
          .select("id,full_name,headline,skills,country,avatar_path,category")
          .eq("role", "freelancer")
          .not("headline", "is", null)
          .or(
            `full_name.ilike.%${term}%,headline.ilike.%${term}%,country.ilike.%${term}%,skills.cs.{${term}}`
          )
          .limit(4)
      : Promise.resolve({ data: [] });

    Promise.all([jobQuery, peoplePromise]).then(([jobsRes, peopleRes]) => {
      if (jobsRes.error) setError(jobsRes.error.message);
      else setJobs(jobsRes.data);
      setPeople(peopleRes.data || []);
      setLoading(false);
    });
  }, [type, q]);

  const clearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("q");
    setSearchParams(next);
  };

  return (
    <section className="section">
      <div className="container">
        <h1>Opportunities</h1>

        {q && (
          <p className="muted">
            Showing results for "{q}". <button type="button" className="link-btn" onClick={clearSearch}>Clear search</button>
          </p>
        )}

        {!loading && people.length > 0 && (
          <>
            <h2 style={{ marginTop: 24 }}>Freelancers</h2>
            <div className="grid">
              {people.map((p) => (
                <div className="card" key={p.id}>
                  <div className="card-head">
                    <Avatar path={p.avatar_path} name={p.full_name} size={44} />
                    <h3>
                      <Link to={`/freelancers/${p.id}`}>{p.full_name || "Freelancer"}</Link>
                    </h3>
                  </div>
                  {p.category && (
                    <p style={{ margin: "0 0 6px" }}>
                      <span className="skill">{CATEGORY_LABEL[p.category]}</span>
                    </p>
                  )}
                  {p.headline && <p>{p.headline}</p>}
                  <Link to={`/freelancers/${p.id}`}>View profile and work →</Link>
                </div>
              ))}
            </div>
            <p className="muted" style={{ marginTop: 8 }}>
              <Link to={`/freelancers?q=${encodeURIComponent(q)}`}>See all freelancers matching "{q}" →</Link>
            </p>
            <h2 style={{ marginTop: 32 }}>Opportunities</h2>
          </>
        )}

        <div className="filters">
          {TYPES.map((t) => (
            <button
              key={t.value}
              className={"chip" + (type === t.value ? " chip-on" : "")}
              onClick={() => setType(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && <div className="notice bad">{error}</div>}
        {loading ? (
          <p>Loading...</p>
        ) : jobs.length === 0 ? (
          <p>
            {q
              ? "No opportunities match your search."
              : "No opportunities posted yet. Check back soon."}
          </p>
        ) : (
          <div className="list">
            {jobs.map((j) => (
              <div className="card" key={j.id}>
                <h3>
                  <Link to={`/jobs/${j.id}`}>{j.title}</Link>
                </h3>
                <p className="muted">
                  {j.company_name} · {LABEL[j.job_type]}
                  {j.location ? ` · ${j.location}` : ""}
                  {j.is_remote ? " · Remote" : ""}
                </p>
                <Link to={`/jobs/${j.id}`}>View details and apply →</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}