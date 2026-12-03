import { Link } from "react-router-dom";
import { services } from "../data/services";
import WelcomePopup from "../components/WelcomePopup";

export default function Home() {
  return (
    <>
      <WelcomePopup />
      <section className="gf-hero">
  <div className="container gf-hero-grid">
    <div className="gf-hero-text">
      <span className="gf-pill">Jobs · Contracts · Internships</span>
      <h1>Find the right opportunity. Or the right talent.</h1>
      <p>
        GoFind brings freelancers, job seekers, clients and employers together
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
        <strong>Job seeker</strong><span>Find jobs and internships</span>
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
      <section className="section">
        <div className="container">
          <h2>What we offer</h2>
          <div className="grid">
            {services.map((s) => (
              <div className="card" key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
  <div className="container">
    <h2>How it works</h2>
    <div className="grid">
      <div className="card">
        <h3>1. Create a free account</h3>
        <p>Join as a freelancer, job seeker, employer or client.</p>
      </div>
      <div className="card">
        <h3>2. Build, post or apply</h3>
        <p>Complete your profile, post an opportunity, or apply to one that fits you.</p>
      </div>
      <div className="card">
        <h3>3. Get connected</h3>
        <p>Employers see who applied, and clients find the right freelancer for their project.</p>
      </div>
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
          Reach freelancers and job seekers from around the world, and review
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

      <section className="hero">
        <div className="container">
          <h2 style={{ marginTop: 0 }}>Know someone who should be here?</h2>
          <p>
            Share your personal referral link from your dashboard and help
            others find opportunity too.
          </p>
          <div className="actions">
            <Link to="/signup" className="btn">Get started</Link>
            <Link to="/contact" className="btn btn-outline">Talk to us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
