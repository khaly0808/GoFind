import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { services } from "../data/services";
import { CATEGORIES } from "../data/categories";
import Avatar from "../components/Avatar";
import WelcomePopup from "../components/WelcomePopup";
import "./home.css";

const TYPE_LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };

const STEPS = [
  { title: "Create a free account", text: "Join as a freelancer, Career Seeker, employer or client." },
  { title: "Build, post or apply", text: "Complete your profile, post an opportunity, or apply to one that fits you." },
  { title: "Get connected", text: "Employers see who applied, and clients find the right freelancer for their project." },
];

const REASONS = [
  { title: "Free to join", text: "Creating an account and posting an opportunity costs nothing." },
  { title: "Approved listings", text: "Every opportunity is reviewed before it goes live." },
  { title: "Direct messaging", text: "Talk to employers, clients and freelancers without leaving GoFind." },
  { title: "Your profile, your control", text: "Freelancer profiles are public. Career Seeker profiles are visible only to employers you apply to." },
];

const FAQ = [
  { q: "Does it cost anything to join?", a: "No. Joining is free, and employers can post jobs, contracts and internships for free." },
  { q: "Who can use GoFind?", a: "Anyone, anywhere. You can join as a freelancer, Career Seeker, employer or client." },
  { q: "Who can see my profile?", a: "Freelancer profiles are public so clients can find you. Career Seeker profiles are visible only to the employers you apply to." },
  { q: "How do I hire a freelancer?", a: "Browse the freelancers, open a profile to see their experience and portfolio, then send a message." },
  { q: "Why is my opportunity not showing yet?", a: "New opportunities appear once the GoFind team has approved them." },
];

const posted = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [people, setPeople] = useState([]);
  const [seekPhoto, setSeekPhoto] = useState(true);
  const [counts, setCounts] = useState({ jobs: 0, people: 0 });

  useEffect(() => {
    supabase
      .from("jobs")
      .select("id,title,company_name,job_type,location,is_remote,created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(4)
      .then(({ data }) => setJobs(data || []));
    supabase
      .from("profiles")
      .select("id,full_name,headline,skills,country,avatar_path,category")
      .eq("role", "freelancer")
      .not("headline", "is", null)
      .order("created_at", { ascending: false })
      .limit(4)
      .then(({ data }) => setPeople(data || []));
  }, []);

  useEffect(() => {
    Promise.all([
      supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "approved"),
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "freelancer").not("headline", "is", null),
    ]).then(([j, p]) => setCounts({ jobs: j.count || 0, people: p.count || 0 }));
  }, []);

  return (
    <>
      <WelcomePopup />
      <section className="gf-hero">
        <div className="container gf-hero-grid">
          <div className="gf-hero-text">
            <span className="gf-pill">Jobs · Contracts · Internships</span>
            <h1>Find the right opportunity. Or the right talent.</h1>
            <p>
              GoFind brings freelancers, Career Seekers, clients and employers together
              in one place, with easy access to opportunities from around the world.
            </p>
            <div className="actions">
              <Link to="/jobs" className="btn btn-arrow">Browse opportunities</Link>
              <Link to="/signup" className="btn btn-outline">Create a free account</Link>
            </div>
            <p className="gf-trust">Free to join · Open to everyone worldwide</p>
          </div>

          <div className="gf-photo">
            <img
              src="/hero-team.webp"
              srcSet="/hero-team-640.webp 640w, /hero-team.webp 1000w"
              sizes="(max-width: 860px) 100vw, 50vw"
              width="1000"
              height="750"
              alt="Three colleagues talking around a laptop in a bright, blue-walled office"
            />
            <Link to="/jobs" className="gf-float gf-float-top">
              <span className="gf-float-dot">I</span>
              <span>Marketing internship<small>Browse internships</small></span>
            </Link>
            <Link to="/freelancers" className="gf-float gf-float-bottom">
              <span className="gf-float-dot">F</span>
              <span>UI designer<small>Find design freelancers</small></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="gf-role-strip">
            <Link to="/signup?role=freelancer" className="gf-role-tile">
              <strong>Freelancer</strong><span>Offer your skills and get hired</span>
            </Link>
            <Link to="/signup?role=jobseeker" className="gf-role-tile">
              <strong>Career Seeker</strong><span>Find jobs and internships</span>
            </Link>
            <Link to="/signup?role=employer" className="gf-role-tile">
              <strong>Employer</strong><span>Post roles and review applicants</span>
            </Link>
            <Link to="/signup?role=client" className="gf-role-tile">
              <strong>Client</strong><span>Hire a freelancer for a project</span>
            </Link>
          </div>
        </div>
      </section>

      {(counts.jobs > 0 || counts.people > 0) && (
        <section className="hm-stats">
          <div className="container hm-stats-row">
            <div><strong>{counts.jobs}</strong><span>{counts.jobs === 1 ? "open opportunity" : "open opportunities"}</span></div>
            <div><strong>{counts.people}</strong><span>{counts.people === 1 ? "freelancer" : "freelancers"}</span></div>
            <div><strong>{CATEGORIES.length}</strong><span>categories</span></div>
          </div>
        </section>
      )}

      <section className="hm-section">
        <div className="container">
          <div className="hm-head">
            <h2>Browse freelancers by category</h2>
            <Link to="/freelancers">View all</Link>
          </div>
          <div className="hm-cats">
            {CATEGORIES.map((c) => (
              <Link key={c.value} to={`/freelancers?category=${c.value}`} className="hm-cat">{c.label}</Link>
            ))}
          </div>
        </div>
      </section>

      {jobs.length > 0 && (
        <section className="hm-section hm-alt">
          <div className="container">
            <div className="hm-head">
              <h2>Latest opportunities</h2>
              <Link to="/jobs">View all</Link>
            </div>
            <div className="grid hm-grid">
              {jobs.map((j) => (
                <Link to={`/jobs/${j.id}`} className="card hm-job" key={j.id}>
                  <span className="hm-job-type">{TYPE_LABEL[j.job_type]}</span>
                  <h3>{j.title}</h3>
                  <p className="muted">{j.company_name}</p>
                  <p className="muted">
                    {[j.location, j.is_remote ? "Remote" : ""].filter(Boolean).join(", ") || "Location not stated"}
                  </p>
                  <small>Posted {posted(j.created_at)}</small>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="hm-section">
        <div className="container">
          <h2 className="hm-center">How it works</h2>
          <div className="grid hm-grid hm-grid--3">
            {STEPS.map((s, i) => (
              <div className="card hm-step" key={s.title}>
                <span className="hm-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {people.length > 0 && (
        <section className="hm-section hm-alt">
          <div className="container">
            <div className="hm-head">
              <h2>Featured freelancers</h2>
              <Link to="/freelancers">View all</Link>
            </div>
            <div className="grid hm-grid">
              {people.map((p) => (
                <Link to={`/freelancers/${p.id}`} className="card hm-person" key={p.id}>
                  <Avatar path={p.avatar_path} name={p.full_name} size={64} />
                  <h3>{p.full_name || "Freelancer"}</h3>
                  <p className="hm-headline">{p.headline}</p>
                  {p.country && <p className="muted">{p.country}</p>}
                  {p.skills?.length > 0 && (
                    <div>{p.skills.slice(0, 3).map((s, i) => <span className="skill" key={i}>{s}</span>)}</div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="hm-seek-wrap">
        <div className="container">
          <div className={"hm-seek" + (seekPhoto ? "" : " hm-seek--nophoto")}>
            <div className="hm-seek-text">
              <h2>Looking for work? Showcase your skills and get hired.</h2>
              <p>
                Build a free profile with your experience and portfolio, then
                apply to approved jobs, contracts and internships.
              </p>
              <div className="gf-banner-actions">
                <Link to="/signup?role=freelancer" className="gf-cta-light">Join as a freelancer</Link>
                <Link to="/jobs" className="gf-cta-ghost">Find a job</Link>
              </div>
            </div>
            {seekPhoto && (
              <img
                className="hm-seek-photo"
                src="/freelancer-banner.webp"
                srcSet="/freelancer-banner-640.webp 640w, /freelancer-banner.webp 1000w"
                sizes="(max-width: 860px) 100vw, 50vw"
                width="1000"
                height="800"
                alt="A freelancer smiling at a laptop in a bright, light-filled workspace"
                loading="lazy"
                onError={() => setSeekPhoto(false)}
              />
            )}
          </div>
        </div>
      </section>

      <section className="hm-section">
        <div className="container">
          <h2 className="hm-center">Why GoFind</h2>
          <div className="grid hm-grid">
            {REASONS.map((r) => (
              <div className="card" key={r.title}>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-section hm-alt">
        <div className="container">
          <h2 className="hm-center">What we offer</h2>
          <div className="grid hm-grid">
            {services.slice(0, 4).map((s) => (
              <div className="card" key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="gf-banner">
        <div className="container">
          <div className="gf-banner-card">
            <figure className="gf-banner-photo">
              <img
                src="/banner.webp"
                srcSet="/banner-640.webp 640w, /banner.webp 1000w"
                sizes="(max-width: 860px) 100vw, 50vw"
                width="1000"
                height="800"
                alt="Three creative professionals working in a bright blue and cream studio"
                loading="lazy"
              />
            </figure>
            <div className="gf-banner-text">
              <h2>Hiring? Post a job, contract or internship.</h2>
              <p>
                Reach freelancers and Career Seekers from around the world, and review
                everyone who applies in one place.
              </p>
              <div className="gf-banner-actions">
                <Link to="/signup?role=employer" className="gf-cta-light">Join as an employer</Link>
                <Link to="/freelancers" className="gf-cta-ghost">Hire a freelancer</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hm-section">
        <div className="container hm-faq-wrap">
          <h2 className="hm-center">Frequently asked questions</h2>
          {FAQ.map((f) => (
            <details className="hm-faq" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="hm-final">
        <div className="container">
          <h2>Ready to get started?</h2>
          <p>
            Create a free account to apply, hire or get hired. Have a question
            first? Send us an enquiry and the team will get back to you.
          </p>
          <div className="gf-banner-actions">
            <Link to="/signup" className="gf-cta-light">Create a free account</Link>
            <Link to="/contact" className="gf-cta-ghost">Send an enquiry</Link>
          </div>
        </div>
      </section>
    </>
  );
}
