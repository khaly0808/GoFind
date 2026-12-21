import { Link } from "react-router-dom";

export default function About() {
  return (
    <section className="section">
      <div className="container narrow">
        <h1>About GoFind</h1>
        <p className="lead">
          GoFind is where talent and opportunity meet. Freelancers, job
          seekers, clients and employers from anywhere in the world connect in
          one simple, free place, with no complicated steps.
        </p>

        <h2>What you can do on GoFind</h2>
        <div className="grid">
          <div className="card">
            <h3>Offer your skills</h3>
            <p>
              Freelancers build a profile with their portfolio and experience,
              get found by clients, and apply for projects that fit them.
            </p>
          </div>
          <div className="card">
            <h3>Find a job or internship</h3>
            <p>
              Career Seekers browse part-time, full-time, contract and internship
              roles from organizations around the world, and apply in a few clicks.
            </p>
          </div>
          <div className="card">
            <h3>Hire for a project</h3>
            <p>
              Clients look through freelancer profiles and find the right
              person for the work they need done.
            </p>
          </div>
          <div className="card">
            <h3>Post opportunities</h3>
            <p>
              Employers post jobs, contracts and internships, then review the
              people who apply and reach out directly.
            </p>
          </div>
        </div>

        <h2>How it works</h2>
        <div className="grid">
          <div className="card">
            <h3>1. Create a free account</h3>
            <p>
              Choose how you want to join: as a freelancer, Career Seeker,
              employer or client.
            </p>
          </div>
          <div className="card">
            <h3>2. Build, post or apply</h3>
            <p>
              Complete your profile, post an opportunity, or apply to one that
              suits you.
            </p>
          </div>
          <div className="card">
            <h3>3. Get connected</h3>
            <p>
              Employers see applicants and reach out, and clients find
              freelancers whose work fits their project.
            </p>
          </div>
        </div>

        <h2>Why GoFind</h2>
        <div className="grid">
          <div className="card">
            <h3>Free to join</h3>
            <p>Creating an account costs nothing.</p>
          </div>
          <div className="card">
            <h3>Open to everyone</h3>
            <p>Every kind of skill and every career stage is welcome, from first internship to experienced professional.</p>
          </div>
          <div className="card">
            <h3>Simple by design</h3>
            <p>Clear profiles, clear listings, and a straightforward way to apply.</p>
          </div>
        </div>

        <h2>Refer someone</h2>
        <p>
          Every account has its own referral link. Share it with people who
          could benefit from GoFind, and we will link them to you when they
          sign up.
        </p>

        <div style={{ marginTop: 32, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link to="/signup" className="btn btn-arrow">Create your account</Link>
          <Link to="/contact" className="btn btn-outline">Talk to us</Link>
        </div>
      </div>
    </section>
  );
}