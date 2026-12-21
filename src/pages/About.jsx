import { Link } from "react-router-dom";
import "./home.css";
import "./about.css";

const AUDIENCES = [
  {
    letter: "F",
    title: "Freelancers",
    text: "Build a profile with your portfolio and experience, get found by clients, and apply for projects that fit you.",
    to: "/signup?role=freelancer",
    cta: "Join as a freelancer",
  },
  {
    letter: "C",
    title: "Career Seekers",
    text: "Browse part-time, full-time, contract and internship roles from organizations around the world, and apply in a few clicks.",
    to: "/signup?role=jobseeker",
    cta: "Join as a Career Seeker",
  },
  {
    letter: "E",
    title: "Employers",
    text: "Post jobs, contracts and internships, then review the people who apply and reach out directly.",
    to: "/signup?role=employer",
    cta: "Join as an employer",
  },
  {
    letter: "C",
    title: "Clients",
    text: "Look through freelancer profiles and find the right person for the work you need done.",
    to: "/signup?role=client",
    cta: "Join as a client",
  },
];

const STEPS = [
  { title: "Create a free account", text: "Choose how you want to join: as a freelancer, Career Seeker, employer or client." },
  { title: "Build, post or apply", text: "Complete your profile, post an opportunity, or apply to one that suits you." },
  { title: "Get connected", text: "Employers see applicants and reach out, and clients find freelancers whose work fits their project." },
];

const VALUES = [
  { title: "Free to join", text: "Creating an account costs nothing." },
  { title: "Open to everyone", text: "Every kind of skill and every career stage is welcome, from first internship to experienced professional." },
  { title: "Simple by design", text: "Clear profiles, clear listings, and a straightforward way to apply." },
  { title: "Reviewed listings", text: "Every opportunity is reviewed by our team before it goes live." },
];

export default function About() {
  return (
    <>
      <section className="gf-hero">
        <div className="container gf-hero-grid">
          <div className="gf-hero-text">
            <span className="gf-pill">About GoFind</span>
            <h1>Where talent and opportunity meet</h1>
            <p>
              Freelancers, Career Seekers, clients and employers from anywhere in
              the world connect in one simple, free place, with no complicated steps.
            </p>
            <div className="actions">
              <Link to="/signup" className="btn">Create your account</Link>
              <Link to="/jobs" className="btn btn-outline">Browse opportunities</Link>
            </div>
          </div>
          <div className="gf-photo">
            <img
              src="/hero-team.webp"
              srcSet="/hero-team-640.webp 640w, /hero-team.webp 1000w"
              sizes="(max-width: 860px) 100vw, 50vw"
              width="1000"
              height="750"
              alt="Three colleagues talking around a laptop in a bright office"
            />
          </div>
        </div>
      </section>

      <section className="hm-section">
        <div className="container">
          <div className="ab-head">
            <h2>What you can do on GoFind</h2>
            <p>Four ways to join, one place to connect.</p>
          </div>
          <div className="grid hm-grid">
            {AUDIENCES.map((a) => (
              <div className="card ab-aud" key={a.title}>
                <span className="ab-icon" aria-hidden="true">{a.letter}</span>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
                <Link to={a.to}>{a.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-section hm-alt">
        <div className="container">
          <div className="ab-head">
            <h2>How it works</h2>
            <p>Three steps from sign-up to your first connection.</p>
          </div>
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

      <section className="hm-section">
        <div className="container">
          <div className="ab-head">
            <h2>What we stand for</h2>
            <p>The principles behind how GoFind works.</p>
          </div>
          <div className="grid hm-grid">
            {VALUES.map((v) => (
              <div className="card ab-value" key={v.title}>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hm-final">
        <div className="container">
          <h2>Join GoFind today</h2>
          <p>
            Every account has its own referral link, so you can bring in people
            who could benefit too. Have a question first? Talk to us.
          </p>
          <div className="gf-banner-actions">
            <Link to="/signup" className="gf-cta-light">Create your account</Link>
            <Link to="/contact" className="gf-cta-ghost">Talk to us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
