import { Link } from "react-router-dom";
import { services } from "../data/services";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Find the right opportunity. Or the right talent.</h1>
          <p>
            GoFind connects freelancers, job seekers, and employers in one
            place, with easy access to jobs, contracts, and internships.
          </p>
          <div className="actions">
            <Link to="/services" className="btn">
              Explore services
            </Link>
            <Link to="/contact" className="btn btn-outline">
              Talk to us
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
    </>
  );
}