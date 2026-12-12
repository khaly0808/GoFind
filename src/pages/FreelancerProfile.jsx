import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import MessageButton from "../components/MessageButton";
import { imageUrl } from "../components/PortfolioEditor";
import ZoomImage from "../components/ZoomImage";
import Avatar from "../components/Avatar";
import { CATEGORY_LABEL } from "../data/categories";
const LOOKING_LABEL = { full_time: "Full-time", part_time: "Part-time", contract: "Contract", internship: "Internship" };

export default function FreelancerProfile() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    (async () => {
const { data: p } = await supabase
  .from("profiles")
  .select("id,full_name,headline,bio,skills,country,avatar_path,category,looking_for")
  .eq("id", id)
  .in("role", ["freelancer", "jobseeker"])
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

  return (
    <section className="section">
      <div className="container narrow">
        <p><Link to="/freelancers">← All freelancers</Link></p>

        <div className="profile-top">
          <Avatar path={p.avatar_path} name={p.full_name} size={104} />
          <div>
            <h1>{p.full_name || "Freelancer"}</h1>
            {p.headline && <p className="lead" style={{ margin: "4px 0" }}>{p.headline}</p>}
            {p.category && <p style={{ margin: "8px 0 0" }}><span className="skill">{CATEGORY_LABEL[p.category] || p.category}</span></p>}
            {p.looking_for?.length > 0 && (
  <p className="muted" style={{ margin: "8px 0 0" }}>
    Looking for: {p.looking_for.map((v) => LOOKING_LABEL[v]).join(", ")}
  </p>
)}
          </div>
        </div>
<div style={{ margin: "16px 0" }}>
  <MessageButton freelancerId={p.id} />
</div>

        {p.skills?.length > 0 && (
          <p>{p.skills.map((s) => <span className="skill" key={s}>{s}</span>)}</p>
        )}

        {p.bio && (
          <>
            <h2>About</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{p.bio}</p>
          </>
        )}

        {experience.length > 0 && (
          <>
            <h2>Professional experience</h2>
            <div className="timeline">
              {experience.map((x) => (
                <div className="card" key={x.id}>
                  <h3>{x.role_title}</h3>
                  <p className="muted">{x.company} · {x.start_year} to {x.end_year || "present"}</p>
                  {x.description && <p>{x.description}</p>}
                </div>
              ))}
            </div>
          </>
        )}

        {portfolio.length > 0 && (
          <>
            <h2>Portfolio</h2>
            <div className="grid">
              {portfolio.map((i) => (
                <div className="card" key={i.id}>
                  {i.image_path && <ZoomImage src={imageUrl(i.image_path)} alt={i.title} />}
                  <h3>{i.title}</h3>
                  {i.description && <p>{i.description}</p>}
                  {i.file_path && <p><a href={imageUrl(i.file_path)} target="_blank" rel="noopener noreferrer">Open PDF →</a></p>}
                  {i.link_url && (
                    <p><a href={i.link_url} target="_blank" rel="noopener noreferrer nofollow">View project →</a></p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {experience.length === 0 && portfolio.length === 0 && (
          <p className="muted">This freelancer has not added experience or portfolio items yet.</p>
        )}
      </div>
    </section>
  );
}