import VerifiedBadge from "../components/VerifiedBadge";
import ReportLink from "../components/ReportLink";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import MessageButton from "../components/MessageButton";
import { imageUrl } from "../components/PortfolioEditor";
import ZoomImage from "../components/ZoomImage";
import PortfolioCover from "../components/PortfolioCover";
import Avatar from "../components/Avatar";
import { CATEGORY_LABEL } from "../data/categories";
import "./profile.css";

const LOOKING_LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };
const ROLE_LABEL = { freelancer: "Freelancer", jobseeker: "Career Seeker", employer: "Employer", client: "Client" };

const empty = { data: [] };

export default function FreelancerProfile() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let off = false;
    setState({ loading: true });
    (async () => {
      const { data: p } = await supabase
        .from("profiles")
        .select("id,full_name,headline,bio,skills,country,avatar_path,category,looking_for,role,company_name,industry,website,verified")
        .eq("id", id)
        .in("role", ["freelancer", "jobseeker", "employer", "client"])
        .maybeSingle();
      if (off) return;
      if (!p) {
        setState({ loading: false, p: null });
        return;
      }
      const isCompany = p.role === "employer" || p.role === "client";
      const [pf, ex, jb] = await Promise.all([
        isCompany
          ? empty
          : supabase.from("portfolio_items").select("*").eq("freelancer_id", id).order("created_at", { ascending: false }),
        isCompany
          ? empty
          : supabase.from("experience").select("*").eq("freelancer_id", id).order("start_year", { ascending: false }),
        p.role === "employer"
          ? supabase
              .from("jobs")
              .select("id,title,job_type,location,is_remote,created_at")
              .eq("employer_id", id)
              .eq("status", "approved")
              .order("created_at", { ascending: false })
          : empty,
      ]);
      if (off) return;
      document.title = `${p.company_name || p.full_name || "Profile"} | GoFind`;
      setState({
        loading: false,
        p,
        portfolio: pf.data || [],
        experience: ex.data || [],
        jobs: jb.data || [],
      });
    })();
    return () => {
      off = true;
    };
  }, [id]);

  if (state.loading) return <p className="container section">Loading...</p>;
  if (!state.p)
    return (
      <section className="section pf">
        <div className="container pf-wrap">
          <div className="pf-card pf-state">
            <h1>This profile is not available</h1>
            <p>It may have been removed, or you may not have access to it.</p>
            <Link className="btn" to="/freelancers">Browse freelancers</Link>
          </div>
        </div>
      </section>
    );

  const { p, portfolio, experience, jobs } = state;
  const isSeeker = p.role === "jobseeker";
  const isCompany = p.role === "employer" || p.role === "client";
  const roleLabel = ROLE_LABEL[p.role] || "Member";
  const name = (isCompany && p.company_name) || p.full_name || roleLabel;
  const headline = isCompany ? p.industry : p.headline;
  const safeSite = p.website && /^https?:\/\//i.test(p.website) ? p.website : "";
  let siteLabel = safeSite;
  try {
    siteLabel = new URL(safeSite).hostname.replace(/^www\./, "");
  } catch {
    /* keep the full address */
  }

  const facts = [
    { label: "Account", value: roleLabel },
    !isCompany && p.category && { label: "Category", value: CATEGORY_LABEL[p.category] },
    isCompany && p.industry && { label: "Industry", value: p.industry },
    p.country && { label: "Location", value: p.country },
    isCompany && p.company_name && p.full_name && { label: "Represented by", value: p.full_name },
  ].filter(Boolean);

  const nothingToShow = !isCompany && experience.length === 0 && portfolio.length === 0;

  return (
    <section className="section pf">
      <div className="container pf-wrap">
        {!isSeeker && !isCompany && (
          <Link to="/freelancers" className="pf-back">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 6-6 6 6 6" />
            </svg>
            All freelancers
          </Link>
        )}

        <header className="pf-hero">
          <div className="pf-banner" aria-hidden="true" />
          <div className="pf-hero-body">
            <span className="pf-avatar">
              <Avatar path={p.avatar_path} name={name} size={112} zoom />
            </span>
            <h1>{name}</h1>
            {p.verified && ["freelancer", "employer"].includes(p.role) && <VerifiedBadge kind={p.role} />}
            {headline && <p className="pf-headline">{headline}</p>}
            <div className="pf-chips">
              <span className="pf-chip pf-chip--role">{roleLabel}</span>
              {!isCompany && p.category && <span className="pf-chip">{CATEGORY_LABEL[p.category]}</span>}
              {p.country && (
                <span className="pf-chip">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
                    <circle cx="12" cy="9.5" r="2.5" />
                  </svg>
                  {p.country}
                </span>
              )}
            </div>
            <div className="pf-actions">
              {isCompany ? (
                safeSite && (
                  <a className="btn btn-outline" href={safeSite} target="_blank" rel="noopener noreferrer nofollow">
                    Visit website
                  </a>
                )
              ) : (
                <MessageButton freelancerId={p.id} />
              )}
            </div>
          </div>
        </header>

        <div className="pf-grid">
          <div className="pf-main">
            <section className="pf-card">
              <h2>{isCompany ? "About the company" : "About"}</h2>
              {p.bio ? (
                <p className="pf-bio">{p.bio}</p>
              ) : (
                <p className="pf-empty">
                  {isCompany ? "No description added yet." : "This member has not written an introduction yet."}
                </p>
              )}
            </section>

            {p.role === "employer" && (
              <section className="pf-card">
                <h2>Open opportunities</h2>
                {jobs.length === 0 ? (
                  <p className="pf-empty">No opportunities are open right now.</p>
                ) : (
                  <ul className="pf-jobs">
                    {jobs.map((j) => (
                      <li key={j.id}>
                        <Link to={`/jobs/${j.id}`} className="pf-job">
                          <span className="pf-job-main">
                            <strong>{j.title}</strong>
                            <span className="pf-job-tags">
                              {LOOKING_LABEL[j.job_type] && <span>{LOOKING_LABEL[j.job_type]}</span>}
                              {j.location && <span>{j.location}</span>}
                              {j.is_remote && <span>Remote</span>}
                            </span>
                          </span>
                          <span className="pf-job-go">View</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {experience.length > 0 && (
              <section className="pf-card">
                <h2>Professional experience</h2>
                <div className="pf-timeline">
                  {experience.map((x) => (
                    <div className="pf-entry" key={x.id}>
                      <h3>{x.role_title}</h3>
                      <p className="pf-entry-meta">
                        {x.company}, {x.start_year} to {x.end_year || "present"}
                      </p>
                      {x.description && <p className="pf-entry-text">{x.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {portfolio.length > 0 && (
              <section className="pf-card">
                <h2>Portfolio</h2>
                <div className="pf-tiles">
                  {portfolio.map((i) => (
                    <article className="pf-tile" key={i.id}>
                      <div className="pf-tile-media">
                        {i.image_path ? (
                          <ZoomImage src={imageUrl(i.image_path)} alt={i.title} />
                        ) : (
                          <PortfolioCover title={i.title} link={i.link_url} file={i.file_path && imageUrl(i.file_path)} />
                        )}
                      </div>
                      <div className="pf-tile-body">
                        <h3>{i.title}</h3>
                        {i.description && <p>{i.description}</p>}
                        {(i.file_path || i.link_url) && (
                          <div className="pf-tile-links">
                            {i.file_path && (
                              <a href={imageUrl(i.file_path)} target="_blank" rel="noopener noreferrer">Open PDF</a>
                            )}
                            {i.link_url && (
                              <a href={i.link_url} target="_blank" rel="noopener noreferrer nofollow">View project</a>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {nothingToShow && (
              <p className="pf-empty pf-empty--box">No experience or portfolio items added yet.</p>
            )}
          </div>

          <aside className="pf-side">
            <section className="pf-card">
              <h2>Details</h2>
              <dl className="pf-facts">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
                {isCompany && safeSite && (
                  <div>
                    <dt>Website</dt>
                    <dd>
                      <a href={safeSite} target="_blank" rel="noopener noreferrer nofollow">{siteLabel}</a>
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            {p.looking_for?.length > 0 && (
              <section className="pf-card">
                <h2>Looking for</h2>
                <div className="pf-skills">
                  {p.looking_for.map((v) => (
                    <span className="pf-skill" key={v}>{LOOKING_LABEL[v] || v}</span>
                  ))}
                </div>
              </section>
            )}

            {p.skills?.length > 0 && (
              <section className="pf-card">
                <h2>Skills</h2>
                <div className="pf-skills">
                  {p.skills.map((s, i) => (
                    <span className="pf-skill" key={i}>{s}</span>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </div>
        <ReportLink what="profile" />
      </div>
    </section>
  );
}
