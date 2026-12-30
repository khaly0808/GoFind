import VerifiedBadge from "../components/VerifiedBadge";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Avatar from "../components/Avatar";
import { CATEGORIES, CATEGORY_LABEL } from "../data/categories";
import { useAuth } from "../lib/AuthContext";
import { loadZone, saveZone, inScope, closeness } from "../lib/location";
import ZoneBar from "../components/ZoneBar";
import "./freelancers.css";

const SORTED = [...CATEGORIES].sort((a, b) => a.label.localeCompare(b.label));

export default function Freelancers() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { profile } = useAuth();
  const [savedZone, setSavedZone] = useState(() => loadZone());
  const zone = savedZone.country ? savedZone : { ...savedZone, country: profile?.country || "" };
  const [scope, setScope] = useState("near");

  // Category and search text live in the page address, so results can be bookmarked.
  const [params, setParams] = useSearchParams();
  const rawCat = params.get("category") || "";
  const cat = Object.prototype.hasOwnProperty.call(CATEGORY_LABEL, rawCat) ? rawCat : "";
  const q = params.get("q") || "";
  const country = params.get("country") || "";
  const sort = params.get("sort") || "az";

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
      .select("id,full_name,headline,skills,country,state,city,avatar_path,category,verified")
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

  // Country is free text on profiles, so group spellings that differ only in case or spaces.
  const key = (v) => (v || "").trim().toLowerCase();
  const countries = [...new Map(people.filter((p) => key(p.country)).map((p) => [key(p.country), p.country.trim()]))]
    .sort((a, b) => a[1].localeCompare(b[1]));

  // Profiles with no state yet still count as nearby within the same country.
  const zoned = people.filter((p) =>
    inScope(p, scope === "near" && !p.state ? { ...zone, state: "" } : zone, scope));
  const shown = zoned.filter(
    (p) =>
      (!cat || p.category === cat) &&
      (!country || key(p.country) === country) &&
      [p.full_name, p.headline, (p.skills || []).join(" "), p.country, CATEGORY_LABEL[p.category]]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  // People arrive newest first from the database.
  if (sort === "old") shown.reverse();
  if (sort === "az")
    shown.sort((a, b) =>
      (scope === "near" && closeness(b, zone) - closeness(a, zone)) ||
      (a.full_name || "").localeCompare(b.full_name || ""));

  const clearFilters = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("category");
      next.delete("q");
      next.delete("country");
      return next;
    }, { replace: true });

  const chips = [{ value: "", label: "All" }, ...SORTED];

  const filtering = !!(cat || country || q.trim());

  return (
    <>
      <header className="fl-hero">
        <div className="container">
          <h1>Find a freelancer</h1>
          <p>Browse skilled professionals across many fields.</p>
          <div className="fl-find">
            <input
              aria-label="Search freelancers"
              placeholder="Search by name or skill"
              value={q}
              onChange={(e) => setParam("q", e.target.value)}
            />
            <select aria-label="Filter by country" value={country} onChange={(e) => { setParam("country", e.target.value); if (e.target.value) setScope("world"); }}>
              <option value="">All countries</option>
              {countries.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <section className="section fl-body">
        <div className="container fl-layout">
          <nav className="fl-cats" aria-label="Filter by category">
            {chips.map((c) => (
              <button
                type="button"
                key={c.value}
                className={"fl-cat" + (cat === c.value ? " is-on" : "")}
                aria-pressed={cat === c.value}
                onClick={() => setParam("category", c.value)}
              >
                <span>{c.value ? c.label : "All categories"}</span>
                {!loading && <small>{c.value ? counts[c.value] || 0 : people.length}</small>}
              </button>
            ))}
          </nav>

          <div className="fl-results">
            <ZoneBar
              zone={zone}
              scope={scope}
              onScope={(v) => { setScope(v); setParam("country", ""); }}
              onZone={(z) => { saveZone(z); setSavedZone(z); setScope("near"); setParam("country", ""); }}
            />
            <div className="fl-bar">
              <p aria-live="polite">
                {!loading && `${shown.length} ${shown.length === 1 ? "freelancer" : "freelancers"}`}
                {filtering && <> <button type="button" className="link-btn" onClick={clearFilters}>Clear filters</button></>}
              </p>
              <select aria-label="Sort freelancers" value={sort} onChange={(e) => setParam("sort", e.target.value)}>
                <option value="az">Name A to Z</option>
                <option value="new">Newest first</option>
                <option value="old">Oldest first</option>
              </select>
            </div>

            {error && <div className="notice bad">{error}</div>}
            {loading ? (
              <p>Loading...</p>
            ) : shown.length === 0 ? (
              <p className="fl-empty">
                {people.length > zoned.length ? (
                  <>Nobody in this area matches. <button type="button" className="link-btn" onClick={() => setScope("world")}>Look worldwide</button></>
                ) : filtering ? "No freelancers match these filters. Clear them to see everyone." : "No freelancers to show yet."}
              </p>
            ) : (
              <div className="fl-grid">
                {shown.map((p) => (
                  <article className="fl-card" key={p.id}>
                    <div className="fl-face">
                      <Avatar path={p.avatar_path} name={p.full_name} size={80} />
                    </div>
                    <h2>{p.full_name || "Freelancer"}</h2>
                    {p.verified && <VerifiedBadge />}
                    <p className="fl-headline">{p.headline}</p>
                    <p className="fl-meta">{CATEGORY_LABEL[p.category]}</p>
                    {p.country && <p className="fl-meta">{[p.city, p.state, p.country].filter(Boolean).join(", ")}</p>}
                    {p.skills?.length > 0 && (
                      <div className="fl-skills">
                        {p.skills.slice(0, 4).map((s, i) => (
                          <span className="skill" key={i}>{s}</span>
                        ))}
                        {p.skills.length > 4 && <span className="skill">+{p.skills.length - 4}</span>}
                      </div>
                    )}
                    <Link className="btn fl-link" to={`/freelancers/${p.id}`}>View profile</Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}