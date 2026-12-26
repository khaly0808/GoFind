import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import { services } from "../data/services";
import { CATEGORIES } from "../data/categories";
import Avatar from "../components/Avatar";
import WelcomePopup from "../components/WelcomePopup";
import "./home.css";

const TYPE_LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };

// Counts under this number look thin on a new platform, so the stats strip shows
// a value line instead. Set to 0 to always show the live counts.
const MIN_PUBLIC_COUNT = 10;

const PAGE_TITLE = "GoFind | Find the right opportunity. Or the right talent.";
const PAGE_DESCRIPTION =
  "GoFind brings freelancers, Career Seekers, clients and employers together in one place, with easy access to opportunities from around the world.";

const ROLES = [
  { to: "/signup?role=freelancer", icon: "laptop", title: "Freelancer", text: "Offer your skills and get hired" },
  { to: "/signup?role=jobseeker", icon: "compass", title: "Career Seeker", text: "Find jobs and internships" },
  { to: "/signup?role=employer", icon: "building", title: "Employer", text: "Post roles and review applicants" },
  { to: "/signup?role=client", icon: "userCheck", title: "Client", text: "Hire a freelancer for a project" },
];

const STEPS = [
  { title: "Create a free account", text: "Join as a freelancer, Career Seeker, employer or client." },
  { title: "Build, post or apply", text: "Complete your profile, post an opportunity, or apply to one that fits you." },
  { title: "Get connected", text: "Employers see who applied, and clients find the right freelancer for their project." },
];

const REASONS = [
  { icon: "gift", title: "Free to join", text: "Creating an account and posting an opportunity costs nothing." },
  { icon: "shield", title: "Approved listings", text: "Every opportunity is reviewed before it goes live." },
  { icon: "chat", title: "Direct messaging", text: "Talk to employers, clients and freelancers without leaving GoFind." },
  { icon: "lock", title: "Your profile, your control", text: "Freelancer profiles are public. Career Seeker profiles are visible only to employers you apply to." },
];

const FAQ = [
  { q: "Does it cost anything to join?", a: "No. Joining is free, and employers can post jobs, contracts and internships for free." },
  { q: "Who can use GoFind?", a: "Anyone, anywhere. You can join as a freelancer, Career Seeker, employer or client." },
  { q: "Who can see my profile?", a: "Freelancer profiles are public so clients can find you. Career Seeker profiles are visible only to the employers you apply to." },
  { q: "How do I hire a freelancer?", a: "Browse the freelancers, open a profile to see their experience and portfolio, then send a message." },
  { q: "Why is my opportunity not showing yet?", a: "New opportunities appear once the GoFind team has approved them." },
];

const POPULAR = [
  { label: "Web developer", to: "/freelancers?q=web%20developer" },
  { label: "Virtual assistant", to: "/freelancers?q=virtual%20assistant" },
  { label: "Internship", to: "/jobs?q=internship" },
];

const posted = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/* ---------- icons ---------- */
const ICONS = {
  laptop: (<><rect x="5" y="5" width="14" height="10" rx="1.5" /><path d="M3 19h18" /></>),
  compass: (<><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>),
  building: (<><rect x="5" y="3" width="14" height="18" rx="1.5" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" /></>),
  userCheck: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 11-4.5M16 16l2 2 4-4" /></>),
  briefcase: (<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>),
  cap: (<><path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6" /></>),
  doc: (<><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></>),
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  palette: (<><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.2-1.6-.4-1 .2-2.1 1.4-2.1H17a4 4 0 0 0 4-4C21 6.9 17 3 12 3Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7.5" r="1" /><circle cx="14.5" cy="7.5" r="1" /></>),
  pen: <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" />,
  play: (<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9.5 5 2.5-5 2.5v-5Z" /></>),
  clipboard: (<><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 2.5h6V6H9zM9 12h6M9 16h4" /></>),
  megaphone: <path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1ZM17 9a4 4 0 0 1 0 6" />,
  headset: (<><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>),
  chat: (<><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" /><path d="M8 10h8M8 13h5" /></>),
  grid: (<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>),
  shield: (<><path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6L12 3Z" /><path d="m9 12 2.2 2.2L15.5 10" /></>),
  lock: (<><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>),
  gift: (<><rect x="3" y="9" width="18" height="11" rx="2" /><path d="M12 9v11M3 13h18M12 9c-2 0-4-1-4-3a2 2 0 0 1 4 0c0-2 4-2 4 0 0 2-2 3-4 3Z" /></>),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  search: (<><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>),
  pin: (<><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>),
  chevron: <path d="m6 9 6 6 6-6" />,
};

function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name] || ICONS.grid}
    </svg>
  );
}

// Pick an icon from the label, so it works whatever the category slugs are
function categoryIcon(label = "") {
  const l = label.toLowerCase();
  if (l.includes("web") || l.includes("app")) return "code";
  if (l.includes("design")) return "palette";
  if (l.includes("writing")) return "pen";
  if (l.includes("video")) return "play";
  if (l.includes("content")) return "doc";
  if (l.includes("project")) return "clipboard";
  if (l.includes("marketing")) return "megaphone";
  if (l.includes("virtual")) return "headset";
  if (l.includes("data")) return "chart";
  if (l.includes("translat")) return "globe";
  if (l.includes("consult")) return "chat";
  return "grid";
}

function serviceIcon(title = "", i = 0) {
  const t = title.toLowerCase();
  if (t.includes("freelanc")) return "laptop";
  if (t.includes("intern")) return "cap";
  if (t.includes("contract")) return "doc";
  if (t.includes("job")) return "briefcase";
  return ["laptop", "briefcase", "doc", "cap"][i % 4];
}

/* ---------- small pieces ---------- */
function SectionHead({ title, sub, to, linkLabel = "View all", center = false }) {
  return (
    <div className={"hm-head" + (center ? " hm-head--center" : "")}>
      <div>
        <h2>{title}</h2>
        {sub && <p className="hm-sub">{sub}</p>}
      </div>
      {to && <Link to={to} className="hm-link">{linkLabel}<Icon name="arrow" size={16} /></Link>}
    </div>
  );
}

function SearchBand() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("jobs");
  const [q, setQ] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(`${mode === "jobs" ? "/jobs" : "/freelancers"}${term ? `?q=${encodeURIComponent(term)}` : ""}`);
  };
  return (
    <div className="hm-search">
      <div className="hm-tabs" role="tablist" aria-label="What are you looking for?">
        <button type="button" role="tab" aria-selected={mode === "jobs"} className={mode === "jobs" ? "is-on" : ""} onClick={() => setMode("jobs")}>
          Opportunities
        </button>
        <button type="button" role="tab" aria-selected={mode === "people"} className={mode === "people" ? "is-on" : ""} onClick={() => setMode("people")}>
          Freelancers
        </button>
      </div>
      <form className="hm-search-form" role="search" onSubmit={submit}>
        <label className="hm-search-box">
          <Icon name="search" size={20} />
          <span className="gf-sr">{mode === "jobs" ? "Search opportunities" : "Search freelancers"}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={mode === "jobs" ? "Job title, company or location" : "Name, skill or country"}
          />
        </label>
        <button className="btn">Search</button>
      </form>
      <div className="hm-popular">
        <span>Popular</span>
        {POPULAR.map((p) => (
          <Link key={p.label} to={p.to}>{p.label}</Link>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { session } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [people, setPeople] = useState([]);
  const [seekPhoto, setSeekPhoto] = useState(true);
  const [counts, setCounts] = useState({ jobs: 0, people: 0 });
  const [catCounts, setCatCounts] = useState({});
  const root = useRef(null);
  const io = useRef(null);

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
      supabase.from("profiles").select("category").eq("role", "freelancer").not("headline", "is", null).limit(1000),
    ]).then(([j, p, c]) => {
      setCounts({ jobs: j.count || 0, people: p.count || 0 });
      const tally = {};
      (c.data || []).forEach((r) => {
        if (r.category) tally[r.category] = (tally[r.category] || 0) + 1;
      });
      setCatCounts(tally);
    });
  }, []);

  // Page title, description and sharing preview
  useEffect(() => {
    const prevTitle = document.title;
    document.title = PAGE_TITLE;
    const tags = [
      ["name", "description", PAGE_DESCRIPTION],
      ["property", "og:title", PAGE_TITLE],
      ["property", "og:description", PAGE_DESCRIPTION],
      ["property", "og:type", "website"],
      ["name", "twitter:card", "summary_large_image"],
    ];
    const made = tags.map(([attr, key, value]) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      const created = !el;
      if (created) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      const prev = el.getAttribute("content");
      el.setAttribute("content", value);
      return { el, created, prev };
    });
    return () => {
      document.title = prevTitle;
      made.forEach(({ el, created, prev }) => (created ? el.remove() : el.setAttribute("content", prev ?? "")));
    };
  }, []);

  // Fade sections in as they scroll into view (off for visitors who prefer less motion)
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    el.classList.add("hm-js");
    io.current = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.current.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    return () => {
      io.current.disconnect();
      el.classList.remove("hm-js");
    };
  }, []);
  // Sections that appear after their data loads also need watching
  useEffect(() => {
    const el = root.current;
    if (!el || !io.current) return;
    el.querySelectorAll(".hm-reveal:not(.is-in)").forEach((n) => io.current.observe(n));
  }, [jobs.length, people.length, counts.jobs]);

  const stats = useMemo(() => {
    const live = counts.jobs >= MIN_PUBLIC_COUNT;
    const many = counts.people >= MIN_PUBLIC_COUNT;
    return [
      live
        ? { value: counts.jobs, label: counts.jobs === 1 ? "open opportunity" : "open opportunities" }
        : { value: "Free", label: "to join and to post" },
      many
        ? { value: counts.people, label: counts.people === 1 ? "freelancer" : "freelancers" }
        : { value: "Worldwide", label: "open to everyone" },
      { value: CATEGORIES.length, label: "categories" },
    ];
  }, [counts]);

  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "GoFind",
      url: siteUrl,
      description: PAGE_DESCRIPTION,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "GoFind",
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/jobs?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div ref={root} className="hm">
      <WelcomePopup />
      {structured.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}

      {/* ================= hero ================= */}
      <section className="hm-hero">
        <div className="container hm-hero-grid">
          <div className="hm-hero-text">
            <span className="hm-pill">Jobs · Contracts · Internships</span>
            <h1>Find the right opportunity. Or the right talent.</h1>
            <p>
              GoFind brings freelancers, Career Seekers, clients and employers together
              in one place, with easy access to opportunities from around the world.
            </p>
            <div className="hm-actions">
              <Link to="/jobs" className="btn btn-arrow">Browse opportunities</Link>
              {session ? (
                <Link to="/dashboard" className="btn btn-outline">Go to dashboard</Link>
              ) : (
                <Link to="/signup" className="btn btn-outline">Create a free account</Link>
              )}
            </div>
            <ul className="hm-trust">
              <li><Icon name="check" size={16} />Free to join</li>
              <li><Icon name="check" size={16} />Open to everyone worldwide</li>
            </ul>
          </div>

          <div className="hm-photo">
            <img
              src="/hero-team.webp"
              srcSet="/hero-team-640.webp 640w, /hero-team.webp 1000w"
              sizes="(max-width: 860px) 100vw, 50vw"
              width="1000"
              height="750"
              alt="Three colleagues talking around a laptop in a bright, blue-walled office"
              fetchpriority="high"
              decoding="async"
            />
            <Link to="/jobs" className="hm-float hm-float--top">
              <span className="hm-float-ico"><Icon name="cap" size={20} /></span>
              <span>Marketing internship<small>Browse internships</small></span>
            </Link>
            <Link to="/freelancers" className="hm-float hm-float--bottom">
              <span className="hm-float-ico"><Icon name="palette" size={20} /></span>
              <span>UI designer<small>Find design freelancers</small></span>
            </Link>
          </div>
        </div>
      </section>

      <div className="hm-search-wrap">
        <div className="container">
          <SearchBand />
        </div>
      </div>

      {/* ================= who is it for ================= */}
      <section className="hm-roles hm-reveal">
        <div className="container">
          <div className="hm-role-grid">
            {ROLES.map((r) => (
              <Link key={r.title} to={r.to} className="hm-role">
                <span className="hm-ico"><Icon name={r.icon} /></span>
                <span className="hm-role-text">
                  <strong>{r.title}</strong>
                  <span>{r.text}</span>
                </span>
                <span className="hm-role-go"><Icon name="arrow" size={18} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= stats ================= */}
      <section className="hm-stats hm-reveal" aria-label="GoFind at a glance">
        <div className="container hm-stats-row">
          {stats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ================= categories ================= */}
      <section className="hm-section hm-reveal">
        <div className="container">
          <SectionHead
            title="Browse freelancers by category"
            sub={`Find skilled people across ${CATEGORIES.length} fields.`}
            to="/freelancers"
          />
          <div className="hm-cats">
            {CATEGORIES.map((c) => {
              const n = catCounts[c.value] || 0;
              return (
                <Link key={c.value} to={`/freelancers?category=${c.value}`} className="hm-cat">
                  <span className="hm-ico hm-ico--sm"><Icon name={categoryIcon(c.label)} size={20} /></span>
                  <span className="hm-cat-text">
                    <strong>{c.label}</strong>
                    {n > 0 && <small>{n} {n === 1 ? "freelancer" : "freelancers"}</small>}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= latest opportunities ================= */}
      {jobs.length > 0 && (
        <section className="hm-section hm-alt hm-reveal">
          <div className="container">
            <SectionHead title="Latest opportunities" sub="Approved and open for applications." to="/jobs" />
            <div className="hm-grid">
              {jobs.map((j) => (
                <Link to={`/jobs/${j.id}`} className="hm-card hm-job" key={j.id}>
                  <div className="hm-job-top">
                    <span className="hm-logo" aria-hidden="true">
                      {(j.company_name || j.title || "?").trim().charAt(0).toUpperCase()}
                    </span>
                    <span className="hm-type">{TYPE_LABEL[j.job_type]}</span>
                  </div>
                  <h3>{j.title}</h3>
                  <p className="hm-company">{j.company_name}</p>
                  <div className="hm-tags">
                    {j.location && <span>{j.location}</span>}
                    {j.is_remote && <span>Remote</span>}
                    {!j.location && !j.is_remote && <span>Location not stated</span>}
                  </div>
                  <small className="hm-foot">Posted {posted(j.created_at)}</small>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= how it works ================= */}
      <section className="hm-section hm-reveal">
        <div className="container">
          <SectionHead title="How it works" sub="Three steps to get started." center />
          <div className="hm-steps">
            {STEPS.map((s, i) => (
              <div className="hm-step" key={s.title}>
                <span className="hm-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= featured freelancers ================= */}
      {people.length > 0 && (
        <section className="hm-section hm-alt hm-reveal">
          <div className="container">
            <SectionHead title="Featured freelancers" sub="Recently joined professionals, ready to work." to="/freelancers" />
            <div className="hm-grid">
              {people.map((p) => (
                <Link to={`/freelancers/${p.id}`} className="hm-card hm-person" key={p.id}>
                  <div className="hm-person-top">
                    <Avatar path={p.avatar_path} name={p.full_name} size={60} />
                    <div>
                      <h3>{p.full_name || "Freelancer"}</h3>
                      {p.country && (
                        <span className="hm-where"><Icon name="pin" size={14} />{p.country}</span>
                      )}
                    </div>
                  </div>
                  <p className="hm-headline">{p.headline}</p>
                  {p.skills?.length > 0 && (
                    <div className="hm-skills">
                      {p.skills.slice(0, 3).map((s, i) => <span key={i}>{s}</span>)}
                    </div>
                  )}
                  <span className="hm-foot hm-foot--link">View profile<Icon name="arrow" size={16} /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= banner for freelancers ================= */}
      <section className="hm-seek-wrap hm-reveal">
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
                decoding="async"
                onError={() => setSeekPhoto(false)}
              />
            )}
          </div>
        </div>
      </section>

      {/* ================= why GoFind ================= */}
      <section className="hm-section hm-reveal">
        <div className="container">
          <SectionHead title="Why GoFind" sub="Hiring and getting hired, kept simple." center />
          <div className="hm-grid">
            {REASONS.map((r) => (
              <div className="hm-card hm-feature" key={r.title}>
                <span className="hm-ico"><Icon name={r.icon} /></span>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= what we offer ================= */}
      <section className="hm-section hm-alt hm-reveal">
        <div className="container">
          <SectionHead title="What we offer" sub="Everything you need to find work or find talent." to="/services" linkLabel="All services" center />
          <div className="hm-grid">
            {services.slice(0, 4).map((s, i) => (
              <div className="hm-card hm-feature" key={s.title}>
                <span className="hm-ico"><Icon name={serviceIcon(s.title, i)} /></span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= banner for employers ================= */}
      <section className="gf-banner hm-banner hm-reveal">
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
                decoding="async"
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

      {/* ================= FAQ ================= */}
      <section className="hm-section hm-reveal">
        <div className="container hm-faq-wrap">
          <SectionHead title="Frequently asked questions" center />
          {FAQ.map((f) => (
            <details className="hm-faq" key={f.q}>
              <summary>
                <span>{f.q}</span>
                <Icon name="chevron" size={20} />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ================= final call to action ================= */}
      <section className="hm-final hm-reveal">
        <div className="container">
          <h2>Ready to get started?</h2>
          <p>
            Create a free account to apply, hire or get hired. Have a question
            first? Send us an enquiry and the team will get back to you.
          </p>
          <div className="gf-banner-actions">
            {session ? (
              <Link to="/dashboard" className="gf-cta-light">Go to dashboard</Link>
            ) : (
              <Link to="/signup" className="gf-cta-light">Create a free account</Link>
            )}
            <Link to="/contact" className="gf-cta-ghost">Send an enquiry</Link>
          </div>
        </div>
      </section>
    </div>
  );
}