import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import CallRow from "../components/CallRow";
import VerifyEmployers from "../components/VerifyEmployers";
import TalentPipeline from "../components/TalentPipeline";
import "./admin.css";

const TYPE_LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };
const JOB_STATUS = {
  pending: { label: "Needs approval", cls: "wait" },
  approved: { label: "Live", cls: "live" },
  closed: { label: "Closed", cls: "off" },
};
const ENQ_STATUS = { new: "New", replied: "Replied", closed: "Closed" };
const OUTCOME_LABEL = { ringing: "No answer", answered: "Answered", ended: "Ended", declined: "Declined" };

const fmt = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

const TABS = [
  { key: "overview", label: "Overview", icon: "home", title: "Admin overview", subtitle: "What needs your attention right now." },
  { key: "opportunities", label: "Opportunities", icon: "briefcase", title: "Opportunities", subtitle: "Approve, close and review every posted opportunity." },
  { key: "employers", label: "Verification", icon: "briefcase", title: "Verification", subtitle: "Give the Verified badge to employers and freelancers you have checked." },
  { key: "enquiries", label: "Enquiries", icon: "mail", title: "Enquiries", subtitle: "Messages sent through the contact form." },
  { key: "briefs", label: "Talent briefs", icon: "briefcase", title: "Talent briefs", subtitle: "Move each client request from new to placed." },
  { key: "calls", label: "Calls", icon: "phone", title: "Calls", subtitle: "Call history. Recordings open only with a logged reason." },
];

export default function Admin() {
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [calls, setCalls] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [jobFilter, setJobFilter] = useState("all");
  const [jobQuery, setJobQuery] = useState("");
  const [enqFilter, setEnqFilter] = useState("all");
  const [callFilter, setCallFilter] = useState("all");

  const load = async () => {
    const j = await supabase
      .from("jobs")
      .select("id,title,company_name,job_type,status,description,created_at")
      .order("created_at", { ascending: false });
    const e = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    const c = await supabase
      .from("call_logs")
      .select(
        "id,caller_id,started_at,ended_at,outcome,recording_path,caller:caller_id(full_name),receiver:receiver_id(full_name)"
      )
      .order("started_at", { ascending: false })
      .limit(100);
    if (j.error || e.error || c.error) setError((j.error || e.error || c.error).message);
    setJobs(j.data || []);
    setEnquiries(e.data || []);
    setCalls(c.data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (profile?.is_admin) load();
  }, [profile]);

  if (!profile?.is_admin)
    return <p className="container section">This page is for administrators only.</p>;

  const asked = params.get("tab");
  const tab = TABS.some((t) => t.key === asked) ? asked : "overview";
  const go = (key) => setParams({ tab: key });

  const setJob = async (id, status) => {
    setBusy(id);
    const { error: err } = await supabase.rpc("admin_set_job_status", { p_job: id, p_status: status });
    if (err) setError(err.message);
    else {
      setError("");
      await load();
    }
    setBusy("");
  };

  const setEnquiry = async (id, status) => {
    setBusy(id);
    const { error: err } = await supabase.rpc("admin_set_enquiry_status", { p_id: id, p_status: status });
    if (err) setError(err.message);
    else {
      setError("");
      await load();
    }
    setBusy("");
  };

  const pendingJobs = jobs.filter((j) => j.status === "pending");
  const liveJobs = jobs.filter((j) => j.status === "approved");
  const newEnquiries = enquiries.filter((q) => q.status === "new");
  const recordings = calls.filter((c) => c.recording_path).length;

  const tabs = TABS.map((t) => ({
    ...t,
    badge: t.key === "opportunities" ? pendingJobs.length : t.key === "enquiries" ? newEnquiries.length : 0,
  }));
  const current = tabs.find((t) => t.key === tab);

  return (
    <section className="section ad">
      <div className="container ad-shell">
        <aside className="ad-side">
          <div className="ad-id">
            <strong>GoFind admin</strong>
            <span>{profile.full_name || "Administrator"}</span>
          </div>
          <nav className="ad-nav" aria-label="Admin sections">
            {tabs.map((t) => (
              <button
                type="button"
                key={t.key}
                className={`ad-nav-item${t.key === tab ? " is-active" : ""}`}
                aria-current={t.key === tab ? "page" : undefined}
                onClick={() => go(t.key)}
              >
                <Icon name={t.icon} />
                <span>{t.label}</span>
                {t.badge > 0 && <span className="ad-nav-badge">{t.badge}</span>}
              </button>
            ))}
          </nav>
        </aside>

        <div className="ad-main">
          <div className="ad-top">
            <h1>{current.title}</h1>
            <p className="ad-sub">{current.subtitle}</p>
          </div>
          {error && <div className="notice bad" role="alert">{error}</div>}

          {tab === "overview" && (
            <>
              <div className="ad-stats">
                <Stat icon="clock" value={pendingJobs.length} label="Waiting for approval" hint={pendingJobs.length ? "Employers are waiting" : "Nothing waiting"} onClick={() => { setJobFilter("pending"); go("opportunities"); }} />
                <Stat icon="briefcase" value={liveJobs.length} label="Live opportunities" hint={`${jobs.length} posted in total`} onClick={() => { setJobFilter("approved"); go("opportunities"); }} />
                <Stat icon="mail" value={newEnquiries.length} label="New enquiries" hint={`${enquiries.length} received in total`} onClick={() => { setEnqFilter("new"); go("enquiries"); }} />
                <Stat icon="phone" value={recordings} label="Recordings saved" hint={`${calls.length} recent calls`} onClick={() => { setCallFilter("recorded"); go("calls"); }} />
              </div>

              <div className="ad-two">
                <div className="ad-card">
                  <div className="ad-card-head">
                    <h2>Waiting for approval</h2>
                    {pendingJobs.length > 0 && (
                      <button type="button" className="link-btn" onClick={() => { setJobFilter("pending"); go("opportunities"); }}>
                        See all
                      </button>
                    )}
                  </div>
                  {loading ? (
                    <p className="muted">Loading...</p>
                  ) : pendingJobs.length === 0 ? (
                    <div className="ad-empty"><p>No opportunities are waiting for approval.</p></div>
                  ) : (
                    <ul className="ad-rows">
                      {pendingJobs.slice(0, 5).map((j) => (
                        <li className="ad-row" key={j.id}>
                          <div className="ad-row-main">
                            <strong>{j.title}</strong>
                            <span className="ad-meta">{j.company_name}, {TYPE_LABEL[j.job_type] || j.job_type}</span>
                          </div>
                          <button type="button" className="btn ad-small" disabled={busy === j.id} onClick={() => setJob(j.id, "approved")}>
                            Approve
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="ad-card">
                  <div className="ad-card-head">
                    <h2>New enquiries</h2>
                    {newEnquiries.length > 0 && (
                      <button type="button" className="link-btn" onClick={() => { setEnqFilter("new"); go("enquiries"); }}>
                        See all
                      </button>
                    )}
                  </div>
                  {loading ? (
                    <p className="muted">Loading...</p>
                  ) : newEnquiries.length === 0 ? (
                    <div className="ad-empty"><p>No new enquiries.</p></div>
                  ) : (
                    <ul className="ad-rows">
                      {newEnquiries.slice(0, 5).map((q) => (
                        <li className="ad-row" key={q.id}>
                          <div className="ad-row-main">
                            <strong>{q.name}</strong>
                            <span className="ad-meta">{q.topic}, {fmt(q.created_at)}</span>
                          </div>
                          <button type="button" className="btn btn-outline ad-small" onClick={() => { setEnqFilter("new"); go("enquiries"); }}>
                            Open
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}

          {tab === "opportunities" && (
            <OpportunitiesTab
              jobs={jobs}
              loading={loading}
              busy={busy}
              filter={jobFilter}
              setFilter={setJobFilter}
              query={jobQuery}
              setQuery={setJobQuery}
              onStatus={setJob}
            />
          )}

          {tab === "employers" && <VerifyEmployers />}

          {tab === "briefs" && <TalentPipeline />}

          {tab === "enquiries" && (
            <EnquiriesTab
              enquiries={enquiries}
              loading={loading}
              busy={busy}
              filter={enqFilter}
              setFilter={setEnqFilter}
              onStatus={setEnquiry}
            />
          )}

          {tab === "calls" && (
            <CallsTab calls={calls} loading={loading} filter={callFilter} setFilter={setCallFilter} />
          )}
        </div>
      </div>
    </section>
  );
}

function Chips({ options, value, onChange, label }) {
  return (
    <div className="ad-filters" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.key}
          className={`chip${value === o.key ? " chip-on" : ""}`}
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
        >
          {o.label}
          <span className="chip-count">{o.n}</span>
        </button>
      ))}
    </div>
  );
}

function OpportunitiesTab({ jobs, loading, busy, filter, setFilter, query, setQuery, onStatus }) {
  const count = (s) => jobs.filter((j) => j.status === s).length;
  const term = query.trim().toLowerCase();
  const shown = jobs
    .filter((j) => filter === "all" || j.status === filter)
    .filter(
      (j) =>
        !term ||
        (j.title || "").toLowerCase().includes(term) ||
        (j.company_name || "").toLowerCase().includes(term)
    );

  return (
    <div className="ad-card">
      <div className="ad-toolbar">
        <Chips
          label="Filter by status"
          value={filter}
          onChange={setFilter}
          options={[
            { key: "all", label: "All", n: jobs.length },
            { key: "pending", label: "Needs approval", n: count("pending") },
            { key: "approved", label: "Live", n: count("approved") },
            { key: "closed", label: "Closed", n: count("closed") },
          ]}
        />
        <input
          className="ad-search"
          type="search"
          placeholder="Search title or company"
          aria-label="Search opportunities"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="ad-empty"><p>{jobs.length === 0 ? "Nothing here yet." : "No opportunities match this filter."}</p></div>
      ) : (
        <ul className="ad-rows">
          {shown.map((j) => {
            const st = JOB_STATUS[j.status] || JOB_STATUS.closed;
            return (
              <li className="ad-row ad-row--top" key={j.id}>
                <div className="ad-row-main">
                  <div className="ad-row-title">
                    <strong>{j.title}</strong>
                    <span className={`ad-chip ad-chip--${st.cls}`}>{st.label}</span>
                  </div>
                  <span className="ad-meta">
                    {[j.company_name, TYPE_LABEL[j.job_type] || j.job_type].filter(Boolean).join(", ")}
                    {j.created_at ? `, posted ${fmt(j.created_at)}` : ""}
                  </span>
                  {j.description && (
                    <details className="ad-details">
                      <summary>Read description</summary>
                      <p>{j.description}</p>
                    </details>
                  )}
                </div>
                <div className="ad-actions">
                  {j.status !== "approved" && (
                    <button type="button" className="btn ad-small" disabled={busy === j.id} onClick={() => onStatus(j.id, "approved")}>
                      Approve
                    </button>
                  )}
                  {j.status !== "closed" && (
                    <button type="button" className="btn btn-outline ad-small" disabled={busy === j.id} onClick={() => onStatus(j.id, "closed")}>
                      Close
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function EnquiriesTab({ enquiries, loading, busy, filter, setFilter, onStatus }) {
  const count = (s) => enquiries.filter((q) => q.status === s).length;
  const shown = filter === "all" ? enquiries : enquiries.filter((q) => q.status === filter);

  return (
    <div className="ad-card">
      <div className="ad-toolbar">
        <Chips
          label="Filter by status"
          value={filter}
          onChange={setFilter}
          options={[
            { key: "all", label: "All", n: enquiries.length },
            { key: "new", label: "New", n: count("new") },
            { key: "replied", label: "Replied", n: count("replied") },
            { key: "closed", label: "Closed", n: count("closed") },
          ]}
        />
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="ad-empty"><p>{enquiries.length === 0 ? "No enquiries yet." : "No enquiries match this filter."}</p></div>
      ) : (
        <div className="ad-list">
          {shown.map((q) => (
            <article className="ad-enq" key={q.id}>
              <div className="ad-enq-head">
                <div className="ad-row-main">
                  <div className="ad-row-title">
                    <strong>{q.name}</strong>
                    {q.topic && <span className="ad-chip ad-chip--topic">{q.topic}</span>}
                  </div>
                  <span className="ad-meta">
                    <a href={`mailto:${q.email}`}>{q.email}</a>, {fmt(q.created_at)}
                  </span>
                </div>
                <label className="ad-status">
                  <span>Status</span>
                  <select value={q.status} disabled={busy === q.id} onChange={(e) => onStatus(q.id, e.target.value)}>
                    {Object.entries(ENQ_STATUS).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="ad-enq-msg">{q.message}</p>
              <a
                className="btn btn-outline ad-small"
                href={`mailto:${q.email}?subject=${encodeURIComponent(`Re: ${q.topic || "Your enquiry to GoFind"}`)}`}
              >
                Reply by email
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function CallsTab({ calls, loading, filter, setFilter }) {
  const outcomes = [...new Set(calls.map((c) => c.outcome).filter(Boolean))];
  const options = [
    { key: "all", label: "All", n: calls.length },
    { key: "recorded", label: "With recording", n: calls.filter((c) => c.recording_path).length },
    ...outcomes.map((o) => ({
      key: o,
      label: OUTCOME_LABEL[o] || o,
      n: calls.filter((c) => c.outcome === o).length,
    })),
  ];
  const shown =
    filter === "all"
      ? calls
      : filter === "recorded"
      ? calls.filter((c) => c.recording_path)
      : calls.filter((c) => c.outcome === filter);

  return (
    <div className="ad-card">
      <div className="ad-toolbar">
        <Chips label="Filter by outcome" value={filter} onChange={setFilter} options={options} />
      </div>
      <p className="ad-note">
        Calls are recorded for safety. Open a recording only for a complaint or safety concern. Your reason is logged.
      </p>
      {loading ? (
        <p className="muted">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="ad-empty"><p>{calls.length === 0 ? "No calls yet." : "No calls match this filter."}</p></div>
      ) : (
        <div className="ad-list">
          {shown.map((c) => (
            <CallRow key={c.id} call={c} />
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ icon, value, label, hint, onClick }) {
  return (
    <button type="button" className="ad-stat ad-stat--link" onClick={onClick} aria-label={`${value} ${label}. Open`}>
      <span className="ad-stat-ico" aria-hidden="true"><Icon name={icon} /></span>
      <div>
        <div className="ad-stat-value">{value}</div>
        <div className="ad-stat-label">{label}</div>
        {hint && <div className="ad-stat-hint">{hint}</div>}
      </div>
      <svg className="ad-stat-go" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m9 6 6 6-6 6" />
      </svg>
    </button>
  );
}

const ICONS = {
  home: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z" />,
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  phone: <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5L16 14l4 1.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
};

function Icon({ name }) {
  return (
    <svg className="ad-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
