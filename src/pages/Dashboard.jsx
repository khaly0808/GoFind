import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import Avatar from "../components/Avatar";
import AvatarUploader from "../components/AvatarUploader";
import PortfolioEditor from "../components/PortfolioEditor";
import ExperienceEditor from "../components/ExperienceEditor";
import { CATEGORIES } from "../data/categories";

export default function Dashboard() {
  const { session, profile } = useAuth();
  const [params] = useSearchParams();
  if (!profile) return <p className="container section">Loading...</p>;

  return (
    <section className="section">
      <div className="container">
        <h1>Welcome, {profile.full_name || "there"}</h1>
        <AvatarUploader />
        {params.get("posted") && (
          <div className="notice ok">
            Submitted. Your opportunity will appear on the site once the agency approves it.
          </div>
        )}
        {profile.role === "employer" ? (
          <EmployerView userId={session.user.id} />
        ) : profile.role === "client" ? (
          <ClientView />
        ) : (
          <FreelancerView profile={profile} userId={session.user.id} />
        )}
        <ReferralBox code={profile.referral_code} />
      </div>
    </section>
  );
}

function ClientView() {
  return (
    <>
      <h2>Hire a freelancer</h2>
      <p className="muted">
        Browse skilled freelancers, see their experience and portfolio, and
        find the right person for your project. Messaging is coming soon.
      </p>
      <p>
        <Link className="btn" to="/freelancers">Browse freelancers</Link>
      </p>
    </>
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
          .select("id,job_id,message,contact,created_at,profiles(full_name,headline,skills,country,avatar_path)")
          .in("job_id", j.map((x) => x.id))
          .order("created_at", { ascending: false });
        setApps(a || []);
      }
    })();
  }, [userId]);

  return (
    <>
      <p><Link className="btn" to="/post-job">Post an opportunity</Link></p>
      <h2>Your opportunities</h2>
      {jobs.length === 0 && <p className="muted">You have not posted anything yet.</p>}
      <div className="list">
        {jobs.map((j) => {
          const mine = apps.filter((a) => a.job_id === j.id);
          return (
            <div className="card" key={j.id}>
              <h3>{j.title}</h3>
              <p className="muted">
                {j.status === "pending" ? "Pending approval" : j.status === "approved" ? "Live" : "Closed"} ·{" "}
                {mine.length} applicant(s)
              </p>
              {mine.map((a) => (
                <div key={a.id} className="applicant">
                  <span className="inline-person">
                    <Avatar path={a.profiles?.avatar_path} name={a.profiles?.full_name} size={36} />
                    <strong>{a.profiles?.full_name || "Applicant"}</strong>
                  </span>
                  {a.profiles?.headline ? ` · ${a.profiles.headline}` : ""}
                  <div className="muted">Contact: {a.contact}</div>
                  {a.profiles?.skills?.length > 0 && <div className="muted">Skills: {a.profiles.skills.join(", ")}</div>}
                  {a.message && <div>{a.message}</div>}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}

function FreelancerView({ profile, userId }) {
  const { refreshProfile } = useAuth();
  const [form, setForm] = useState({
    category: profile.category || "",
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
      .select("id,created_at,jobs(id,title,company_name)")
      .eq("freelancer_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => setApps(data || []));
  }, [userId]);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    const { error } = await supabase
      .from("profiles")
      .update({
        category: form.category || null,
        headline: form.headline.trim() || null,
        bio: form.bio.trim() || null,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        country: form.country.trim() || null,
      })
      .eq("id", userId);
    if (error) setError(error.message);
    else {
      setSaved(true);
      refreshProfile();
    }
  };

  return (
    <>
      <h2>Your profile</h2>
      <p className="muted">Your profile is public so clients and employers can find you.</p>
      <form onSubmit={save} className="form">
        <label>
          Your main category
          <select name="category" value={form.category} onChange={update} required>
            <option value="">Choose a category</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>
        <label>
          Headline
          <input name="headline" value={form.headline} onChange={update} maxLength={120} placeholder="e.g. Project proposal writer" />
        </label>
        <label>
          Skills (comma separated)
          <input name="skills" value={form.skills} onChange={update} placeholder="Proposal writing, Research, Editing" />
        </label>
        <label>
          Country
          <input name="country" value={form.country} onChange={update} maxLength={60} />
        </label>
        <label>
          About you
          <textarea name="bio" value={form.bio} onChange={update} rows={5} maxLength={1500} />
        </label>
        <button className="btn">Save profile</button>
        {saved && <div className="notice ok">Saved.</div>}
        {error && <div className="notice bad">{error}</div>}
      </form>

      <p style={{ marginTop: 24 }}>
        <Link to={`/freelancers/${userId}`}>See how your public profile looks →</Link>
      </p>
      <ExperienceEditor userId={userId} />
      <PortfolioEditor userId={userId} />

      <h2 style={{ marginTop: 40 }}>Your applications</h2>
      {apps.length === 0 && <p className="muted">You have not applied to anything yet. <Link to="/jobs">Browse opportunities</Link>.</p>}
      <div className="list">
        {apps.map((a) => (
          <div className="card" key={a.id}>
            <h3>{a.jobs?.title}</h3>
            <p className="muted">{a.jobs?.company_name}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function ReferralBox({ code }) {
  const [copied, setCopied] = useState(false);
  if (!code) return null;
  const link = `${window.location.origin}/signup?ref=${code}`;
  return (
    <div className="card" style={{ marginTop: 40 }}>
      <h3>Refer a friend</h3>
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