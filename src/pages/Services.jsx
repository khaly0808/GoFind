import { Link } from "react-router-dom";
import { services } from "../data/services";

export default function Services() {
  return (
    <section className="section">
      <div className="container">
        <h1>Our services</h1>
        <p className="lead">
          Whether you are looking for work, looking for talent, or looking to
          hire for a project, GoFind makes it simple.
        </p>

        <div className="grid">
          {services.map((s) => (
            <div className="card" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 32, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link to="/signup" className="btn btn-arrow">Get started free</Link>
          <Link to="/jobs" className="btn btn-outline">Browse opportunities</Link>
        </div>

        <p style={{ marginTop: 24 }}>
          Have a question? <Link to="/contact">Send us an enquiry</Link>.
        </p>
      </div>
    </section>
  );
}