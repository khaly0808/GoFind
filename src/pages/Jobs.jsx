import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Avatar from "../components/Avatar";
import { CATEGORY_LABEL } from "../data/categories";
import "./jobs.css";

const TYPES = [
  { value: "", label: "All" },
  { value: "contract", label: "Contract" },
  { value: "full_time", label: "Full-time" },
  { value: "internship", label: "Internship" },
  { value: "part_time", label: "Part-time" },
];
const LABEL = Object.fromEntries(TYPES.map((t) => [t.value, t.label]));

const posted = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function Jobs() {
  const [type, setType] = useState("");
  const [jobs, setJobs] = useState([]);
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const [draft, setDraft] = useState(q);

  useEffect(() => setDraft(q), [q]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    const term = q.replace(/[,%_(){}"\\]/g, " ").trim();

    let jobQuery = supabase
      .from("jobs")
      .select("id,title,company_name,job_type,location,is_remote,description,created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (term) {
      jobQuery = jobQuery.or(
        `title.ilike.%${term}%,company_name.ilike.%${term}%,location.ilike.%${term}%,description.ilike.%${term}%`
      );
    }

    // A search term such as a skill may describe a person rather than a job
    const peoplePromise = term
      ? supabase
          .from("profiles")
          .select("id,full_name,headline,skills,country,avatar_path,category")
          .eq("role", "freelancer")
          .not("headline", "is", null)
          .or(`full_name.ilike.%${term}%,headline.ilike.%${term}%,country.ilike.%${term}%,skills.cs.{${term}}`)
          .limit(4)
      : Promise.resolve({ data: [] });

    Promise.all([jobQuery, peoplePromise]).then(([jobsRes, peopleRes]) => {
      if (!current) return;
      if (jobsRes.error) setError(jobsRes.error.message);
      else setJobs(jobsRes.data || []);
      setPeople(peopleRes.data || []);
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, [q]);

  const search = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set("q", value.trim());
    else next.delete("q");
    setSearchParams(next);
  };

  const shown = type ? jobs.filter((j) => j.job_type === type) : jobs;
  const count = (value) => (value ? jobs.filter((j) => j.job_type === value).length : jobs.length);

  return (
    <>
      <header className="jb-hero">
        <div className="container jb-wrap">
          <h1>Opportunities</h1>
          <p>Find full-time, part-time, contract and internship roles.</p>
          <form className="jb-search" role="search" onSubmit={(e) => { e.preventDefault(); search(draft); }}>
            <input
              aria-label="Search opportunities"
              placeholder="Job title, company or location"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button className="btn">Search</button>
          </form>
        </div>
      </header>

      <section className="section jb-body">
        <div className="container jb-wrap">
          <div className="filters" role="group" aria-label="Filter by job type">
            {TYPES.map((t) => (
              <button
                type="button"
                key={t.value}
                className={"chip" + (type === t.value ? " chip-on" : "")}
                aria-pressed={type === t.value}
                onClick={() => setType(t.value)}
              >
                {t.label}
                {!loading && <span className="chip-count">{count(t.value)}</span>}
              </button>
            ))}
          </div>

          {!loading && (
            <p className="muted" aria-live="polite">
              Showing {shown.length} {shown.length === 1 ? "opportunity" : "opportunities"}
              {q && <> for "{q}". <button type="button" className="link-btn" onClick={() => search("")}>Clear search</button></>}
            </p>
          )}
          {error && <div className="notice bad">{error}</div>}

          {loading ? (
            <p>Loading...</p>
          ) : shown.length === 0 ? (
            <p className="jb-empty">
              {q || type ? "No opportunities match your search." : "No opportunities posted yet. Check back soon."}
            </p>
          ) : (
            <div className="list">
              {shown.map((j) => (
                <article className="card jb-card" key={j.id}>
                  <span className="jb-logo" aria-hidden="true">
                    {(j.company_name || j.title || "?").trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="jb-main">
                    <h2><Link to={`/jobs/${j.id}`}>{j.title}</Link></h2>
                    <p className="muted">{j.company_name}</p>
                    <div className="jb-tags">
                      <span>{LABEL[j.job_type]}</span>
                      {j.location && <span>{j.location}</span>}
                      {j.is_remote && <span>Remote</span>}
                    </div>
                  </div>
                  <div className="jb-side">
                    <small>Posted {posted(j.created_at)}</small>
                    <Link className="btn" to={`/jobs/${j.id}`}>View and apply</Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && people.length > 0 && (
            <>
              <h2 style={{ marginTop: 40 }}>Freelancers matching "{q}"</h2>
              <div className="grid">
                {people.map((p) => (
                  <div className="card" key={p.id}>
                    <div className="card-head">
                      <Avatar path={p.avatar_path} name={p.full_name} size={44} />
                      <h3><Link to={`/freelancers/${p.id}`}>{p.full_name || "Freelancer"}</Link></h3>
                    </div>
                    {p.category && <span className="skill">{CATEGORY_LABEL[p.category]}</span>}
                    {p.headline && <p>{p.headline}</p>}
                  </div>
                ))}
              </div>
              <p><Link to={`/freelancers?q=${encodeURIComponent(q)}`}>See all matching freelancers</Link></p>
            </>
          )}
        </div>
      </section>
    </>
  );
}