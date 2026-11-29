import { Link } from "react-router-dom";
import { services } from "../data/services";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Find the right opportunity. Or the right talent.</h1>
          <p>
            GoFind brings freelancers, job seekers and employers together in
            one place, with easy access to jobs, contracts and internships.
          </p>
          <div className="actions">
            <Link to="/jobs" className="btn">Browse opportunities</Link>
            <Link to="/signup" className="btn btn-outline">Create a free account</Link>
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
              <h3>1. Create an account</h3>
              <p>Sign up for free as a freelancer or as an employer.</p>
            </div>
            <div className="card">
              <h3>2. Post or apply</h3>
              <p>Employers post opportunities. Freelancers build a profile and apply.</p>
            </div>
            <div className="card">
              <h3>3. Get connected</h3>
              <p>Employers see who applied and get in touch directly.</p>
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
