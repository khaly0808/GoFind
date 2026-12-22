import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import Avatar from "../components/Avatar";
import AvatarUploader from "../components/AvatarUploader";
import PortfolioEditor from "../components/PortfolioEditor";
import ApplicantActions from "../components/ApplicantActions";
import ExperienceEditor from "../components/ExperienceEditor";
import { CATEGORIES } from "../data/categories";
import CompanyProfile from "../components/CompanyProfile";
import "./dashboard.css";

const LOOKING_FOR = [
  { value: "contract", label: "Contract" },
  { value: "full_time", label: "Full-time" },
  { value: "internship", label: "Internship" },
  { value: "part_time", label: "Part-time" },
];

const ROLE_LABEL = {
  client: "Client",
  employer: "Employer",
  freelancer: "Freelancer",
  jobseeker: "Career Seeker",
};

const STATUS_LABEL = { pending: "Pending", accepted: "Accepted", declined: "Declined" };
const JOB_STATUS = {
  approved: { label: "Live", cls: "live" },
  pending: { label: "Pending approval", cls: "wait" },
  closed: { label: "Closed", cls: "off" },
};

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const statusOf = (a) => (STATUS_LABEL[a.status] ? a.status : "pending");
const firstName = (p) => (p.full_name || "").trim().split(/\s+/)[0] || "there";

/* ------------------------------------------------------------------ */
/* Entry point: pick the dashboard for the account type                 */
/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const { session, profile } = useAuth();
  if (!profile || !session) return <p className="container section">Loading...</p>;
  const userId = session.user.id;

  if (profile.role === "employer") return <EmployerDashboard profile={profile} userId={userId} />;
  if (profile.role === "client") return <ClientDashboard profile={profile} userId={userId} />;
  return (
    <MemberDashboard
      profile={profile}
      userId={userId}
      isSeeker={profile.role === "jobseeker"}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Shared shell: sidebar, page title and section content                */
/* ------------------------------------------------------------------ */

function useDashTabs(keys, fallback, postedTab) {
  const [params, setParams] = useSearchParams();
  const asked = params.get("tab");
  const defaultTab = postedTab && params.get("posted") ? postedTab : fallback;
  const tab = keys.includes(asked) ? asked : defaultTab;
  const go = (key, extra = {}) => {
    const next = new URLSearchParams();
    next.set("tab", key);
    Object.entries(extra).forEach(([k, v]) => {
      if (v && v !== "all") next.set(k, v);
    });
    setParams(next);
  };
  return { tab, go, params, setParams };
}

function Shell({ profile, tabs, tab, onTab, action, notice, children }) {
  const isCompany = profile.role === "employer" || profile.role === "client";
  const displayName = (isCompany && profile.company_name) || profile.full_name || "Your account";
  const sub = isCompany
    ? [profile.company_name ? profile.full_name : null, ROLE_LABEL[profile.role]]
        .filter(Boolean)
        .join(", ")
    : profile.headline || ROLE_LABEL[profile.role];
  const current = tabs.find((t) => t.key === tab) || tabs[0];

  return (
    <section className="section db">
      <div className="container dx-shell">
        <aside className="dx-side">
          <div className="dx-id">
            <span className="dx-avatar">
              <Avatar path={profile.avatar_path} name={displayName} size={60} />
            </span>
            <div className="dx-id-text">
              <strong>{displayName}</strong>
              <span>{sub}</span>
            </div>
          </div>
          <nav className="dx-nav" aria-label="Dashboard sections">
            {tabs.map((t) => (
              <button
                type="button"
                key={t.key}
                className={`dx-nav-item${t.key === tab ? " is-active" : ""}`}
                aria-current={t.key === tab ? "page" : undefined}
                onClick={() => onTab(t.key)}
              >
                <Icon name={t.icon} />
                <span>{t.label}</span>
                {t.badge > 0 && <span className="dx-nav-badge">{t.badge}</span>}
              </button>
            ))}
          </nav>
        </aside>

        <div className="dx-main">
          <div className="dx-top">
            <div>
              <h1>{current.title}</h1>
              {current.subtitle && <p className="dx-sub">{current.subtitle}</p>}
            </div>
            {action}
          </div>
          {notice}
          {children}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Employer                                                             */
/* ------------------------------------------------------------------ */

function EmployerDashboard({ profile, userId }) {
  const KEYS = ["overview", "opportunities", "applicants", "profile"];
  const { tab, go, params } = useDashTabs(KEYS, "overview", "opportunities");
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let off = false;
    (async () => {
      const { data: j, error } = await supabase
        .from("jobs")
        .select("id,title,status,created_at,location,is_remote")
        .eq("employer_id", userId)
        .order("created_at", { ascending: false });
      if (error) console.error(error);
      if (off) return;
      setJobs(j || []);
      if (j?.length) {
        const { data: a, error: appsError } = await supabase
          .from("applications")
          .select("id,status,job_id,freelancer_id,message,contact,created_at,profiles(full_name,headline,skills,country,avatar_path)")
          .in("job_id", j.map((x) => x.id))
          .order("created_at", { ascending: false });
        if (appsError) console.error(appsError);
        if (!off) setApps(a || []);
      }
      if (!off) setLoading(false);
    })();
    return () => {
      off = true;
    };
  }, [userId]);

  const changeStatus = (id, status) =>
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));

  const titleOf = Object.fromEntries(jobs.map((j) => [j.id, j.title]));
  const live = jobs.filter((j) => j.status === "approved").length;
  const awaitingApproval = jobs.filter((j) => j.status === "pending").length;
  const pendingApps = apps.filter((a) => statusOf(a) === "pending");
  const accepted = apps.filter((a) => statusOf(a) === "accepted").length;

  const tabs = [
    { key: "overview", label: "Overview", icon: "home", title: `Welcome back, ${firstName(profile)}`, subtitle: "Here is what is happening with your opportunities." },
    { key: "opportunities", label: "Opportunities", icon: "briefcase", title: "Opportunities", subtitle: "Everything you have posted on GoFind." },
    { key: "applicants", label: "Applicants", icon: "users", badge: pendingApps.length, title: "Applicants", subtitle: "Review, message and respond to people who applied." },
    { key: "profile", label: "Company profile", icon: "building", title: "Company profile", subtitle: "This is what applicants see when they open your profile." },
  ];

  const completeness = [
    { label: "Company logo", done: !!profile.avatar_path },
    { label: "Company name", done: !!profile.company_name },
    { label: "Industry", done: !!profile.industry },
    { label: "Website", done: !!profile.website },
    { label: "Country", done: !!profile.country },
    { label: "About the company", done: !!profile.bio },
  ];

  return (
    <Shell
      profile={profile}
      tabs={tabs}
      tab={tab}
      onTab={go}
      action={<Link className="btn" to="/post-job">Post an opportunity</Link>}
      notice={
        params.get("posted") && (
          <div className="notice ok">
            Submitted. Your opportunity will appear on the site once the agency approves it.
          </div>
        )
      }
    >
      {tab === "overview" && (
        <>
          <div className="dx-stats">
            <Stat icon="briefcase" value={live} label="Live opportunities" hint={awaitingApproval ? `${awaitingApproval} awaiting approval` : "Visible on the site"} />
            <Stat icon="users" value={apps.length} label="Total applicants" hint={`Across ${jobs.length} ${jobs.length === 1 ? "opportunity" : "opportunities"}`} />
            <Stat icon="clock" value={pendingApps.length} label="Waiting for your reply" hint={pendingApps.length ? "Needs your attention" : "You are all caught up"} />
            <Stat icon="check" value={accepted} label="Accepted" hint="Applicants you said yes to" />
          </div>

          <div className="dx-two">
            <div className="db-card">
              <div className="db-title">
                <h2>Waiting for your reply</h2>
                {pendingApps.length > 0 && (
                  <button type="button" className="link-btn" onClick={() => go("applicants", { status: "pending" })}>
                    See all
                  </button>
                )}
              </div>
              {loading ? (
                <p className="muted">Loading...</p>
              ) : pendingApps.length === 0 ? (
                <div className="dx-empty">
                  <p>
                    {jobs.length === 0
                      ? "You have not posted anything yet. Your first opportunity takes a couple of minutes."
                      : "No applicants are waiting for a reply."}
                  </p>
                  {jobs.length === 0 && <Link className="btn" to="/post-job">Post an opportunity</Link>}
                </div>
              ) : (
                <ul className="dx-rows">
                  {pendingApps.slice(0, 4).map((a) => (
                    <li className="dx-row" key={a.id}>
                      <Avatar path={a.profiles?.avatar_path} name={a.profiles?.full_name} size={42} />
                      <div className="dx-row-main">
                        <strong>{a.profiles?.full_name || "Applicant"}</strong>
                        <span className="dx-meta">
                          Applied for {titleOf[a.job_id] || "an opportunity"} on {fmtDate(a.created_at)}
                        </span>
                      </div>
                      <button type="button" className="btn btn-outline dx-small" onClick={() => go("applicants", { status: "pending" })}>
                        Review
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Completeness items={completeness} onFix={() => go("profile")} />
          </div>

          <ReferralBox code={profile.referral_code} />
        </>
      )}

      {tab === "opportunities" && (
        <div className="db-card">
          <div className="db-title">
            <h2>Your opportunities</h2>
            <Link className="btn" to="/post-job">Post an opportunity</Link>
          </div>
          {loading ? (
            <p className="muted">Loading...</p>
          ) : jobs.length === 0 ? (
            <div className="dx-empty">
              <p>You have not posted anything yet.</p>
              <Link className="btn" to="/post-job">Post an opportunity</Link>
            </div>
          ) : (
            <ul className="dx-rows">
              {jobs.map((j) => {
                const mine = apps.filter((a) => a.job_id === j.id);
                const st = JOB_STATUS[j.status] || JOB_STATUS.closed;
                const where = [j.location, j.is_remote ? "Remote" : null].filter(Boolean).join(", ");
                return (
                  <li className="dx-row" key={j.id}>
                    <div className="dx-row-main">
                      <strong>{j.title}</strong>
                      <span className="dx-meta">
                        {where ? `${where}, ` : ""}Posted {fmtDate(j.created_at)}
                      </span>
                    </div>
                    <span className={`dx-chip dx-chip--${st.cls}`}>{st.label}</span>
                    <button
                      type="button"
                      className="btn btn-outline dx-small"
                      disabled={mine.length === 0}
                      onClick={() => go("applicants", { job: j.id })}
                    >
                      {mine.length} {mine.length === 1 ? "applicant" : "applicants"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {tab === "applicants" && (
        <ApplicantsTab
          jobs={jobs}
          apps={apps}
          titleOf={titleOf}
          loading={loading}
          jobFilter={params.get("job") || ""}
          statusFilter={params.get("status") || "all"}
          onFilter={(patch) =>
            go("applicants", {
              job: patch.job ?? (params.get("job") || ""),
              status: patch.status ?? (params.get("status") || "all"),
            })
          }
          onStatusChange={changeStatus}
        />
      )}

      {tab === "profile" && (
        <>
          <PhotoCard title="Company logo" />
          <CompanyProfile profile={profile} userId={userId} />
        </>
      )}
    </Shell>
  );
}

function ApplicantsTab({ jobs, apps, titleOf, loading, jobFilter, statusFilter, onFilter, onStatusChange }) {
  const inJob = jobFilter ? apps.filter((a) => a.job_id === jobFilter) : apps;
  const count = (s) => inJob.filter((a) => statusOf(a) === s).length;
  const shown = statusFilter === "all" ? inJob : inJob.filter((a) => statusOf(a) === statusFilter);

  const chips = [
    { key: "all", label: "All", n: inJob.length },
    { key: "pending", label: "Pending", n: count("pending") },
    { key: "accepted", label: "Accepted", n: count("accepted") },
    { key: "declined", label: "Declined", n: count("declined") },
  ];

  return (
    <div className="db-card">
      <div className="dx-filterbar">
        <div className="dx-filters" role="group" aria-label="Filter by status">
          {chips.map((c) => (
            <button
              type="button"
              key={c.key}
              className={`chip${statusFilter === c.key ? " chip-on" : ""}`}
              onClick={() => onFilter({ status: c.key })}
            >
              {c.label}
              <span className="chip-count">{c.n}</span>
            </button>
          ))}
        </div>
        {jobs.length > 1 && (
          <select
            className="dx-select"
            aria-label="Filter by opportunity"
            value={jobFilter}
            onChange={(e) => onFilter({ job: e.target.value })}
          >
            <option value="">All opportunities</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>{j.title}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="dx-empty">
          <p>
            {apps.length === 0
              ? "No one has applied yet. Applicants appear here as soon as they apply."
              : "No applicants match this filter."}
          </p>
        </div>
      ) : (
        <div className="dx-list">
          {shown.map((a) => (
            <ApplicantRow key={a.id} a={a} jobTitle={titleOf[a.job_id]} onStatusChange={onStatusChange} />
          ))}
        </div>
      )}
    </div>
  );
}

function contactHref(c) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return `mailto:${c}`;
  if (/^\+?[\d\s()-]{6,}$/.test(c)) return `tel:${c.replace(/[^\d+]/g, "")}`;
  return null;
}

function ApplicantRow({ a, jobTitle, onStatusChange }) {
  const p = a.profiles || {};
  const status = statusOf(a);
  const skills = p.skills || [];
  const contact = (a.contact || "").trim();
  const href = contact ? contactHref(contact) : null;
  const hasDetails = skills.length > 0 || a.message || contact;

  return (
    <article className="dx-ap">
      <div className="ap-head">
        <Avatar path={p.avatar_path} name={p.full_name} size={48} />
        <div className="ap-who">
          <strong className="ap-name">{p.full_name || "Applicant"}</strong>
          {p.headline && <span className="ap-headline">{p.headline}</span>}
          <span className="ap-date">
            Applied {fmtDate(a.created_at)}
            {jobTitle ? ` for ${jobTitle}` : ""}
          </span>
        </div>
        <span className={`ap-badge ap-badge--${status}`}>{STATUS_LABEL[status]}</span>
      </div>

      <ApplicantActions application={a} onStatusChange={onStatusChange} />

      {hasDetails && (
        <details className="dx-details">
          <summary>Application details</summary>
          {skills.length > 0 && (
            <div className="ap-section">
              <p className="ap-label">Skills</p>
              <div>
                {skills.map((s) => (
                  <span className="skill" key={s}>{s}</span>
                ))}
              </div>
            </div>
          )}
          {a.message && (
            <div className="ap-section">
              <p className="ap-label">Application message</p>
              <p className="ap-text">{a.message}</p>
            </div>
          )}
          {contact && (
            <div className="ap-section">
              <p className="ap-label">Contact</p>
              {href ? (
                <a className="ap-contact" href={href}>{contact}</a>
              ) : (
                <span className="ap-contact">{contact}</span>
              )}
            </div>
          )}
        </details>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Client                                                               */
/* ------------------------------------------------------------------ */

function ClientDashboard({ profile, userId }) {
  const KEYS = ["overview", "profile"];
  const { tab, go } = useDashTabs(KEYS, "overview");

  const tabs = [
    { key: "overview", label: "Overview", icon: "home", title: `Welcome back, ${firstName(profile)}`, subtitle: "Find the right freelancer and start a conversation." },
    { key: "profile", label: "Your details", icon: "user", title: "Your details", subtitle: "Tell freelancers who they will be working with." },
  ];

  const completeness = [
    { label: "Profile photo", done: !!profile.avatar_path },
    { label: "Company or display name", done: !!profile.company_name },
    { label: "Country", done: !!profile.country },
    { label: "About you", done: !!profile.bio },
  ];

  return (
    <Shell
      profile={profile}
      tabs={tabs}
      tab={tab}
      onTab={go}
      action={<Link className="btn" to="/freelancers">Browse freelancers</Link>}
    >
      {tab === "overview" && (
        <>
          <div className="db-card dx-hire">
            <div>
              <h2>Hire a freelancer</h2>
              <p>
                Browse skilled freelancers, review their experience and portfolio,
                then choose Message on a profile to get in touch.
              </p>
            </div>
            <div className="dx-hire-actions">
              <Link className="btn" to="/freelancers">Browse freelancers</Link>
              <Link className="btn btn-outline" to="/messages">Open messages</Link>
            </div>
          </div>
          <div className="dx-two dx-two--even">
            <Completeness items={completeness} onFix={() => go("profile")} />
            <ReferralBox code={profile.referral_code} />
          </div>
        </>
      )}

      {tab === "profile" && (
        <>
          <PhotoCard title="Profile photo" />
          <CompanyProfile profile={profile} userId={userId} />
        </>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Freelancer and Career Seeker                                         */
/* ------------------------------------------------------------------ */

function MemberDashboard({ profile, userId, isSeeker }) {
  const KEYS = ["overview", "profile", "experience", "portfolio", "applications"];
  const { tab, go } = useDashTabs(KEYS, "overview");
  const { refreshProfile } = useAuth();
  const [form, setForm] = useState({
    category: profile.category || "",
    looking_for: profile.looking_for || [],
    headline: profile.headline || "",
    bio: profile.bio || "",
    skills: (profile.skills || []).join(", "),
    country: profile.country || "",
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [apps, setApps] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);

  useEffect(() => {
    supabase
      .from("applications")
      .select("id,status,created_at,jobs(id,title,company_name)")
      .eq("freelancer_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data, error: e }) => {
        if (e) console.error(e);
        setApps(data || []);
        setLoadingApps(false);
      });
  }, [userId]);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const toggleLooking = (value) => {
    const has = form.looking_for.includes(value);
    setForm({
      ...form,
      looking_for: has
        ? form.looking_for.filter((v) => v !== value)
        : [...form.looking_for, value],
    });
    setSaved(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (!isSeeker && !form.headline.trim()) {
      setError("Add a headline so clients and employers can see what you do.\nWithout one, your profile won't be listed.");
      return;
    }
    const shared = {
      headline: form.headline.trim() || null,
      bio: form.bio.trim() || null,
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      country: form.country.trim() || null,
    };
    const payload = isSeeker
      ? { ...shared, looking_for: form.looking_for }
      : { ...shared, category: form.category || null };
    const { error: saveError } = await supabase.from("profiles").update(payload).eq("id", userId);
    if (saveError) setError(saveError.message);
    else {
      setSaved(true);
      refreshProfile();
    }
  };

  const waiting = apps.filter((a) => statusOf(a) === "pending").length;
  const accepted = apps.filter((a) => statusOf(a) === "accepted").length;

  const tabs = [
    { key: "overview", label: "Overview", icon: "home", title: `Welcome back, ${firstName(profile)}`, subtitle: isSeeker ? "Keep your profile ready for the employers you apply to." : "A complete profile helps clients and employers choose you." },
    { key: "profile", label: "Profile", icon: "user", title: "Profile", subtitle: isSeeker ? "Only employers you apply to can see your profile." : "Your profile is public so clients and employers can find you." },
    { key: "experience", label: "Experience", icon: "doc", title: "Experience", subtitle: "Your work history, shown as a timeline on your profile." },
    { key: "portfolio", label: "Portfolio", icon: "image", title: "Portfolio", subtitle: "Projects and certificates that show what you can do." },
    { key: "applications", label: "Applications", icon: "send", badge: waiting, title: "Applications", subtitle: "Where each application you sent stands." },
  ];

  const completeness = [
    { label: "Profile photo", done: !!profile.avatar_path },
    isSeeker
      ? { label: "Job types you want", done: (profile.looking_for || []).length > 0 }
      : { label: "Main category", done: !!profile.category },
    { label: "Headline", done: !!profile.headline },
    { label: "Country", done: !!profile.country },
    { label: "Skills", done: (profile.skills || []).length > 0 },
    { label: "About you", done: !!profile.bio },
  ];

  return (
    <Shell
      profile={profile}
      tabs={tabs}
      tab={tab}
      onTab={go}
      action={
        <Link className="btn btn-outline" to={`/freelancers/${userId}`}>
          {isSeeker ? "Preview your profile" : "View public profile"}
        </Link>
      }
    >
      {tab === "overview" && (
        <>
          <div className="dx-stats dx-stats--three">
            <Stat icon="send" value={apps.length} label="Applications sent" hint={apps.length ? "Since you joined" : "Nothing sent yet"} />
            <Stat icon="clock" value={waiting} label="Waiting for a reply" hint="Employers are reviewing" />
            <Stat icon="check" value={accepted} label="Accepted" hint="Employers who said yes" />
          </div>

          <div className="dx-two">
            <Completeness items={completeness} onFix={() => go("profile")} />
            <div className="db-card">
              <h2>Quick actions</h2>
              <ul className="dx-actions">
                <li><Link to="/jobs">Browse opportunities</Link></li>
                <li><button type="button" className="link-btn" onClick={() => go("experience")}>Add work experience</button></li>
                <li><button type="button" className="link-btn" onClick={() => go("portfolio")}>{isSeeker ? "Add a certificate or project" : "Add a portfolio item"}</button></li>
                <li><Link to="/messages">Open messages</Link></li>
              </ul>
            </div>
          </div>

          <ReferralBox code={profile.referral_code} />
        </>
      )}

      {tab === "profile" && (
        <>
          <PhotoCard title="Profile photo" />
          <div className="db-card">
            <h2>Your details</h2>
            <form onSubmit={save} className="form db-fields">
              {isSeeker ? (
                <fieldset className="db-wide db-checks">
                  <legend>I am looking for</legend>
                  {LOOKING_FOR.map((o) => (
                    <label className="check" key={o.value}>
                      <input
                        type="checkbox"
                        checked={form.looking_for.includes(o.value)}
                        onChange={() => toggleLooking(o.value)}
                      />
                      {o.label}
                    </label>
                  ))}
                </fieldset>
              ) : (
                <label className="db-wide">
                  Main category
                  <select name="category" value={form.category} onChange={update} required>
                    <option value="">Choose a category</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Headline
                <input
                  name="headline"
                  value={form.headline}
                  onChange={update}
                  maxLength={120}
                  required={!isSeeker}
                  placeholder={isSeeker ? "e.g. Marketing graduate seeking an internship" : "e.g. Project proposal writer"}
                />
              </label>
              <label>
                Country
                <input name="country" value={form.country} onChange={update} maxLength={60} />
              </label>
              <label className="db-wide">
                Skills (separate with commas)
                <input name="skills" value={form.skills} onChange={update} placeholder="Research, Excel, Communication" />
              </label>
              <label className="db-wide">
                About you
                <textarea name="bio" value={form.bio} onChange={update} rows={5} maxLength={1500} />
              </label>
              <button className="btn">Save profile</button>
              {saved && <div className="notice ok db-wide">Profile saved.</div>}
              {error && <div className="notice bad db-wide" style={{ whiteSpace: "pre-line" }}>{error}</div>}
            </form>
          </div>
        </>
      )}

      {tab === "experience" && (
        <div className="db-card">
          <ExperienceEditor userId={userId} isPublic={!isSeeker} />
        </div>
      )}

      {tab === "portfolio" && (
        <div className="db-card">
          <PortfolioEditor userId={userId} isPublic={!isSeeker} />
        </div>
      )}

      {tab === "applications" && (
        <div className="db-card">
          <h2>Your applications</h2>
          {loadingApps ? (
            <p className="muted">Loading...</p>
          ) : apps.length === 0 ? (
            <div className="dx-empty">
              <p>You have not applied to anything yet.</p>
              <Link className="btn" to="/jobs">Browse opportunities</Link>
            </div>
          ) : (
            <ul className="dx-rows">
              {apps.map((a) => {
                const status = statusOf(a);
                return (
                  <li className="dx-row" key={a.id}>
                    <div className="dx-row-main">
                      <strong>{a.jobs?.title || "This opportunity is no longer available"}</strong>
                      <span className="dx-meta">
                        {a.jobs?.company_name ? `${a.jobs.company_name}, ` : ""}Applied {fmtDate(a.created_at)}
                      </span>
                    </div>
                    <span className={`ap-badge ap-badge--${status}`}>
                      {status === "accepted" ? "Accepted" : status === "declined" ? "Not selected" : "Waiting"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                  */
/* ------------------------------------------------------------------ */

function PhotoCard({ title }) {
  return (
    <div className="db-card">
      <h2>{title}</h2>
      <AvatarUploader />
    </div>
  );
}

function Stat({ icon, value, label, hint }) {
  return (
    <div className="dx-stat">
      <span className="dx-stat-ico" aria-hidden="true"><Icon name={icon} /></span>
      <div>
        <div className="dx-stat-value">{value}</div>
        <div className="dx-stat-label">{label}</div>
        {hint && <div className="dx-stat-hint">{hint}</div>}
      </div>
    </div>
  );
}

function Completeness({ items, onFix }) {
  const done = items.filter((i) => i.done).length;
  const pct = Math.round((done / items.length) * 100);
  const missing = items.filter((i) => !i.done);
  return (
    <div className="db-card">
      <div className="db-title">
        <h2>Profile strength</h2>
        <strong className="dx-pct">{pct}%</strong>
      </div>
      <div
        className="dx-progress"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profile completeness"
      >
        <span style={{ width: `${pct}%` }} />
      </div>
      {missing.length === 0 ? (
        <p className="muted dx-gap">Your profile is complete.</p>
      ) : (
        <>
          <p className="muted dx-gap">Add these to stand out:</p>
          <div className="dx-todos">
            {missing.map((m) => (
              <button type="button" key={m.label} className="dx-todo" onClick={onFix}>
                {m.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ReferralBox({ code }) {
  const [copied, setCopied] = useState(false);
  if (!code) return null;
  const link = `${window.location.origin}/signup?ref=${code}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };
  return (
    <div className="db-card">
      <h2>Refer a friend</h2>
      <p className="muted">Share this link. People who sign up through it are linked to you.</p>
      <div className="dx-ref">
        <input readOnly value={link} aria-label="Your referral link" onFocus={(e) => e.target.select()} />
        <button type="button" className="btn btn-outline dx-small" onClick={copy}>
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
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
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6a6.5 6.5 0 0 1 3.5 5.4" />
    </>
  ),
  building: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.5" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  doc: (
    <>
      <path d="M7 3h7l5 5v13H7z" />
      <path d="M14 3v5h5M10 13h6M10 17h6" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m4 18 5-5 4 4 3-3 4 4" />
    </>
  ),
  send: <path d="M21 3 3 10.5l7.5 2.5m10.5-10-4 17-6-7m10-10-10 10" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
};

function Icon({ name }) {
  return (
    <svg
      className="dx-ico"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}
