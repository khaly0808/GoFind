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

export default function Dashboard() {
  const { session, profile } = useAuth();
  const [params] = useSearchParams();
  if (!profile) return <p className="container section">Loading...</p>;

  const isMember = profile.role !== "employer" && profile.role !== "client";

  return (
    <section className="section db">
      <div className="container">
        <header className="db-card db-header">
          <div>
            <h1>{profile.full_name || "Welcome"}</h1>
            <p className="db-headline">
              {(isMember && profile.headline) || ROLE_LABEL[profile.role]}
            </p>
            {isMember && (
              <p className="muted">
                {[ROLE_LABEL[profile.role], profile.country].filter(Boolean).join(", ")}
              </p>
            )}
            {isMember && (
              <Link to={`/freelancers/${session.user.id}`}>
                {profile.role === "jobseeker" ? "Preview your profile" : "View your public profile"}
              </Link>
            )}
          </div>
          <AvatarUploader />
        </header>

        {params.get("posted") && (
          <div className="notice ok">
            Submitted. Your opportunity will appear on the site once the agency approves it.
          </div>
        )}

        {!isMember && <CompanyProfile profile={profile} userId={session.user.id} />}

        {profile.role === "employer" ? (
          <EmployerView userId={session.user.id} />
        ) : profile.role === "client" ? (
          <ClientView />
        ) : (
          <MemberView
            profile={profile}
            userId={session.user.id}
            isSeeker={profile.role === "jobseeker"}
          />
        )}
        <ReferralBox code={profile.referral_code} />
      </div>
    </section>
  );
}

function ClientView() {
  return (
    <div className="db-card">
      <h2>Hire a freelancer</h2>
      <p>
        Browse skilled freelancers, review their experience and portfolio, then
        choose Message on a profile to get in touch.
      </p>
      <Link className="btn" to="/freelancers">Browse freelancers</Link>
    </div>
  );
}

const STATUS_LABEL = { pending: "Pending", accepted: "Accepted", declined: "Declined" };

function contactHref(c) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return `mailto:${c}`;
  if (/^\+?[\d\s()-]{6,}$/.test(c)) return `tel:${c.replace(/[^\d+]/g, "")}`;
  return null;
}

function ApplicantCard({ a, onStatusChange }) {
  const p = a.profiles || {};
  const status = STATUS_LABEL[a.status] ? a.status : "pending";
  const skills = p.skills || [];
  const contact = (a.contact || "").trim();
  const href = contact ? contactHref(contact) : null;
  const applied = new Date(a.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="ap">
      <div className="ap-head">
        <Avatar path={p.avatar_path} name={p.full_name} size={52} />
        <div className="ap-who">
          <strong className="ap-name">{p.full_name || "Applicant"}</strong>
          {p.headline && <span className="ap-headline">{p.headline}</span>}
          <span className="ap-date">Applied {applied}</span>
        </div>
        <span className={`ap-badge ap-badge--${status}`}>{STATUS_LABEL[status]}</span>
      </div>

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

      <ApplicantActions application={a} onStatusChange={onStatusChange} />
    </div>
  );
}

function EmployerView({ userId }) {
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    (async () => {
      const { data: j } = await supabase
        .from("jobs")
        .select("id,title,status,created_at")
        .eq("employer_id", userId)
        .order("created_at", { ascending: false });
      setJobs(j || []);
      if (j?.length) {
        const { data: a } = await supabase
          .from("applications")
          .select("id,status,job_id,freelancer_id,message,contact,created_at,profiles(full_name,headline,skills,country,avatar_path)")
          .in("job_id", j.map((x) => x.id))
          .order("created_at", { ascending: false });
        setApps(a || []);
      }
    })();
  }, [userId]);

  const changeStatus = (id, status) =>
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));

  return (
    <div className="db-card">
      <div className="db-title">
        <h2>Your opportunities</h2>
        <Link className="btn" to="/post-job">Post an opportunity</Link>
      </div>
      {jobs.length === 0 && <p className="muted">You have not posted anything yet.</p>}
      <div className="list">
        {jobs.map((j) => {
          const mine = apps.filter((a) => a.job_id === j.id);
          return (
            <div className="card" key={j.id}>
              <h3>{j.title}</h3>
              <p className="muted">
                {j.status === "pending" ? "Pending approval" : j.status === "approved" ? "Live" : "Closed"},{" "}
                {mine.length} {mine.length === 1 ? "applicant" : "applicants"}
              </p>
              {mine.map((a) => (
                <ApplicantCard key={a.id} a={a} onStatusChange={changeStatus} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MemberView({ profile, userId, isSeeker }) {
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

  useEffect(() => {
    supabase
      .from("applications")
      .select("id,status,created_at,jobs(id,title,company_name)")
      .eq("freelancer_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => setApps(data || []));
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
    const { error } = await supabase.from("profiles").update(payload).eq("id", userId);
    if (error) setError(error.message);
    else {
      setSaved(true);
      refreshProfile();
    }
  };

  return (
    <>
      <div className="db-card">
        <h2>Profile</h2>
        <p className="muted">
          {isSeeker
            ? "Only employers you apply to can see your profile. It is not listed publicly."
            : "Your profile is public so clients and employers can find you."}
        </p>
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

      <div className="db-card">
        <ExperienceEditor userId={userId} isPublic={!isSeeker} />
      </div>
      <div className="db-card">
        <PortfolioEditor userId={userId} isPublic={!isSeeker} />
      </div>

      <div className="db-card">
        <h2>Your applications</h2>
        {apps.length === 0 && <p className="muted">You have not applied to anything yet. <Link to="/jobs">Browse opportunities</Link>.</p>}
        <div className="list">
          {apps.map((a) => (
            <div className="card" key={a.id}>
              <h3>{a.jobs?.title}</h3>
              <p className="muted">{a.jobs?.company_name}</p>
              <p>Status: <strong>{a.status === "accepted" ? "Accepted" : a.status === "declined" ? "Not selected" : "Waiting for the employer"}</strong></p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ReferralBox({ code }) {
  const [copied, setCopied] = useState(false);
  if (!code) return null;
  const link = `${window.location.origin}/signup?ref=${code}`;
  return (
    <div className="db-card">
      <h2>Refer a friend</h2>
      <p className="muted">Share this link. People who sign up through it are linked to you.</p>
      <code>{link}</code>{" "}
      <button
        className="link-btn"
        onClick={() => {
          navigator.clipboard.writeText(link);
          setCopied(true);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
