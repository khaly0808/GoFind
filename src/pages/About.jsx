import { Link } from "react-router-dom";

export default function About() {
  return (
    <section className="section">
      <div className="container narrow">
        <h1>About GoFind</h1>
        <p className="lead">
          GoFind makes it easier to find work and to find talent. We connect
          freelancers, job seekers and employers in one simple place.
        </p>

        <h2>Who it is for</h2>
        <div className="grid">
          <div className="card">
            <h3>Freelancers</h3>
            <p>Show your skills, be found by clients, and apply for work that fits you.</p>
          </div>
          <div className="card">
            <h3>Job seekers</h3>
            <p>Find part-time, full-time, contract and internship opportunities.</p>
          </div>
          <div className="card">
            <h3>Employers</h3>
            <p>Post an opportunity and review the people who apply.</p>
          </div>
        </div>

        <h2>How it works</h2>
        <div className="grid">
          <div className="card">
            <h3>1. Create an account</h3>
            <p>Sign up for free as a freelancer or an employer.</p>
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

        <h2>Refer someone</h2>
        <p>
          Every account has its own referral link. Share it with people who
          could benefit, and we will link them to you when they sign up.
        </p>

        <p style={{ marginTop: 32 }}>
          Ready to start? <Link to="/signup">Create your account</Link> or{" "}
          <Link to="/contact">talk to us</Link>.
        </p>
      </div>
    </section>
  );
}