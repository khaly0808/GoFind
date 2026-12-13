import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";

  useEffect(() => {
    setLoading(true);
    let query = supabase
      .from("jobs")
      .select("id,title,company_name,job_type,location,is_remote,description,created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (type) query = query.eq("job_type", type);

    const term = q.trim().replace(/[,%_]/g, " ").trim();
    if (term) {
      query = query.or(
        `title.ilike.%${term}%,company_name.ilike.%${term}%,description.ilike.%${term}%`
      );
    }

    query.then(({ data, error }) => {
      if (error) setError(error.message);
      else setJobs(data);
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