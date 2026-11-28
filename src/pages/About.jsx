import { Link } from "react-router-dom";

export default function About() {
  return (
    <section className="section">
      <div className="container narrow">
        <h1>About GoFind</h1>
        <p className="lead">
          We connect people with opportunity: freelancers looking for clients,
          professionals looking for jobs, and employers looking for talent.
        </p>

        <h2>How it works</h2>
        <div className="grid">
          <div className="card">
            <h3>1. Create an account</h3>
            <p>Sign up as a freelancer or an employer. It is free.</p>
          </div>
          <div className="card">
            <h3>2. Post or apply</h3>
            <p>Employers post opportunities. Freelancers build a profile and apply.</p>
          </div>
          <div className="card">
            <h3>3. Get connected</h3>
            <p>Employers see applicants and reach out directly.</p>
          </div>
        </div>

        <p style={{ marginTop: 32 }}>
          Ready to start? <Link to="/signup">Create your account</Link> or{" "}
          <Link to="/contact">talk to us</Link>.
        </p>
      </div>
    </section>
  );
}