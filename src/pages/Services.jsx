import { Link } from "react-router-dom";
import { services } from "../data/services";

export default function Services() {
  return (
    <section className="section">
      <div className="container">
        <h1>Our services</h1>
        <p className="lead">
          Whether you are looking for work or looking to hire, we make it
          simple.
        </p>
        <div className="grid">
          {services.map((s) => (
            <div className="card" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 32 }}>
          Have a question? <Link to="/contact">Send us an enquiry</Link>.
        </p>
      </div>
    </section>
  );
}