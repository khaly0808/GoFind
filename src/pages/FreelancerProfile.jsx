import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import MessageButton from "../components/MessageButton";
import { imageUrl } from "../components/PortfolioEditor";
import ZoomImage from "../components/ZoomImage";
import Avatar from "../components/Avatar";
import { CATEGORY_LABEL } from "../data/categories";
import "./dashboard.css";
import "./profile.css";
const LOOKING_LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };

export default function FreelancerProfile() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    (async () => {
const { data: p } = await supabase
  .from("profiles")
  .select("id,full_name,headline,bio,skills,country,avatar_path,category,looking_for,role,company_name,industry,website")
  .eq("id", id)
  .in("role", ["freelancer", "jobseeker", "employer", "client"])
  .maybeSingle();
      if (!p) {
        setState({ loading: false, p: null });
        return;
      }
      const [pf, ex] = await Promise.all([
        supabase.from("portfolio_items").select("*").eq("freelancer_id", id).order("created_at", { ascending: false }),
        supabase.from("experience").select("*").eq("freelancer_id", id).order("start_year", { ascending: false }),
      ]);
      setState({ loading: false, p, portfolio: pf.data || [], experience: ex.data || [] });
    })();
  }, [id]);

  if (state.loading) return <p className="container section">Loading...</p>;
  if (!state.p)
    return (
      <p className="container section">
        This profile is not available. <Link to="/freelancers">Back to freelancers</Link>
      </p>
    );

  const { p, portfolio, experience } = state;
  const isSeeker = p.role === "jobseeker";
  const isCompany = p.role === "employer" || p.role === "client";
  const fallbackName = isSeeker ? "Career Seeker" : p.role === "employer" ? "Employer" : p.role === "client" ? "Client" : "Freelancer";
  const name = (isCompany && p.company_name) || p.full_name || fallbackName;

  return (
    <section className="section db">
      <div className="container">
        {!isSeeker && !isCompany && <Link to="/freelancers">Back to all freelancers</Link>}

        <header className="db-card pf-header">
          <Avatar path={p.avatar_path} name={name} size={112} zoom />
          <div className="pf-who">
            <h1>{name}</h1>
            {isCompany && p.company_name && p.full_name && (
  <p className="pf-headline"><strong>{p.full_name}</strong></p>
)}
            {(isCompany ? p.industry : p.headline) && <p className="pf-headline">{isCompany ? p.industry : p.headline}</p>}
            <p className="muted">
              {[isCompany ? fallbackName : CATEGORY_LABEL[p.category], p.country].filter(Boolean).join(", ")}
            </p>
            {p.looking_for?.length > 0 && (
              <p className="muted">Looking for: {p.looking_for.map((v) => LOOKING_LABEL[v]).join(", ")}</p>
            )}
            {isCompany ? (
              p.website && /^https?:\/\//i.test(p.website) && (
                <p><a href={p.website} target="_blank" rel="noopener noreferrer nofollow">Visit website</a></p>
              )
            ) : (
              <div className="pf-action">
                <MessageButton freelancerId={p.id} />
              </div>
            )}
          </div>
        </header>
{isCompany && !p.bio && (
  <div className="db-card">
    <h2>About</h2>
    <p className="db-empty">No description added yet.</p>
  </div>
)}
        {(p.bio || p.skills?.length > 0) && (
          <div className="db-card">
            <h2>About</h2>
            {p.bio && <p className="pf-bio">{p.bio}</p>}
            {p.skills?.length > 0 && (
              <div>{p.skills.map((s, i) => <span className="skill" key={i}>{s}</span>)}</div>
            )}
          </div>
        )}

        {experience.length > 0 && (
          <div className="db-card">
            <h2>Professional experience</h2>
            <div className="db-timeline">
              {experience.map((x) => (
                <div className="db-entry" key={x.id}>
                  <h3>{x.role_title}</h3>
                  <p className="muted">{x.company}, {x.start_year} to {x.end_year || "present"}</p>
                  {x.description && <p>{x.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {portfolio.length > 0 && (
          <div className="db-card">
            <h2>Portfolio</h2>
            <div className="grid">
              {portfolio.map((i) => (
                <div className="card" key={i.id}>
                  {i.image_path && <ZoomImage src={imageUrl(i.image_path)} alt={i.title} />}
                  <h3>{i.title}</h3>
                  {i.description && <p>{i.description}</p>}
                  {i.file_path && <p><a href={imageUrl(i.file_path)} target="_blank" rel="noopener noreferrer">Open PDF</a></p>}
                  {i.link_url && <p><a href={i.link_url} target="_blank" rel="noopener noreferrer nofollow">View project</a></p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {!isCompany && experience.length === 0 && portfolio.length === 0 && (
          <p className="db-empty">No experience or portfolio items added yet.</p>
        )}
      </div>
    </section>
  );
}
