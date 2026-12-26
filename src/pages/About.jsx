import { Link } from "react-router-dom";
import "./company.css";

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
  { title: "Reviewed listings", text: "Every opportunity is checked for credibility before it goes live." },
];

const SIDES = [
  { title: "Looking for work", people: AUDIENCES.slice(0, 2) },
  { title: "Looking to hire", people: AUDIENCES.slice(2) },
];

export default function About() {
  return (
    <div className="co">
      <header className="co-hero">
        <div className="container co-hero-grid">
          <div>
            <h1>Where talent and opportunity meet</h1>
            <p>Freelancers, Career Seekers, clients and employers from anywhere in the world connect in one simple, free place, with no complicated steps.</p>
            <div className="co-actions">
              <Link to="/signup" className="btn">Create your account</Link>
              <Link to="/jobs" className="btn btn-outline">Browse opportunities</Link>
            </div>
          </div>
          <img
            src="/about-desk.webp"
            srcSet="/about-desk-720.webp 720w, /about-desk.webp 1400w"
            sizes="(max-width: 860px) 100vw, 50vw"
            width="1400"
            height="1050"
            alt="Two people laughing across a desk with their laptops, a city skyline behind them"
          />
        </div>
      </header>

      <section className="container co-block co-story">
        <div>
          <h2>Why I started GoFind</h2>
          <p>I kept running into problems with freelancing platforms, especially in how they served the people using them. While job hunting I had good experiences on some sites, but the experience still left me wanting more.</p>
          <p>So I asked: what if there were one platform for everyone, where job seekers, freelancers, employers and clients could offer their services and opportunities, talk by message or call, see each other’s work and build trust?</p>
          <p>That idea became GoFind.</p>
        </div>
        <div className="co-founder">
          <span aria-hidden="true">AJ</span>
          <strong>Akhalumhe J. Austin</strong>
          <small>Founder, GoFind</small>
          <small>Based in Nigeria, open to everyone</small>
        </div>
      </section>

      <section className="container co-block">
        <h2>Two sides, one desk</h2>
        <div className="co-split">
          {SIDES.map((side) => (
            <div className="co-panel" key={side.title}>
              <h3>{side.title}</h3>
              {side.people.map((a) => (
                <div className="co-row" key={a.title}>
                  <h4>{a.title}</h4>
                  <p>{a.text}</p>
                  <Link to={a.to}>{a.cta} &rarr;</Link>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="container co-block">
        <h2>How it works</h2>
        <ol className="co-steps">
          {STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="co-band">
        <div className="container">
          <h2>What we stand for</h2>
          <dl className="co-values">
            {VALUES.map((v) => (
              <div key={v.title}>
                <dt>{v.title}</dt>
                <dd>{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container co-block co-end">
        <h2>Join GoFind today</h2>
        <p>Every account has its own referral link, so you can bring in people who could benefit too. Have a question first? Talk to us.</p>
        <div className="co-actions">
          <Link to="/signup" className="btn">Create your account</Link>
          <Link to="/contact" className="btn btn-outline">Talk to us</Link>
        </div>
      </section>
    </div>
  );
}
