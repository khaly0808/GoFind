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

const LOOKING_FOR = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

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
    <>
      <h2>Hire a freelancer</h2>
      <p className="muted">
        Browse skilled freelancers, see their experience and portfolio, and
        find the right person for your project. Open a profile and choose Message to get in touch.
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
          .select("id,status,job_id,freelancer_id,message,contact,created_at,profiles(full_name,headline,skills,country,avatar_path)")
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
                  <div><Link to={`/freelancers/${a.freelancer_id}`}>View full profile →</Link></div>
                  <ApplicantActions application={a} />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </>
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
      <h2>Your profile</h2>
      <p className="muted">
        {isSeeker
          ? "Only employers you apply to can see your profile. It is not listed publicly."
          : "Your profile is public so clients and employers can find you."}
      </p>
      <form onSubmit={save} className="form">
        {isSeeker ? (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, color: "var(--ink)", marginBottom: 8 }}>
              I am looking for
            </legend>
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
          <label>
            Your main category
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
          Skills (comma separated)
          <input name="skills" value={form.skills} onChange={update} placeholder="Research, Excel, Communication" />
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
        {error && <div className="notice bad" style={{ whiteSpace: "pre-line" }}>{error}</div>}
      </form>

      <p style={{ marginTop: 24 }}>
        <Link to={`/freelancers/${userId}`}>
          {isSeeker ? "Preview your profile (only you and employers you apply to can see it) →" : "See how your public profile looks →"}
        </Link>
      </p>
      <ExperienceEditor userId={userId} isPublic={!isSeeker} />
      <PortfolioEditor userId={userId} isPublic={!isSeeker} />

      <h2 style={{ marginTop: 40 }}>Your applications</h2>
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