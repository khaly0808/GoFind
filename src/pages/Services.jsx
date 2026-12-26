import { Link } from "react-router-dom";
import { services } from "../data/services";
import "./company.css";

const GROUPS = [
  { title: "For people looking for work", items: services.slice(0, 4), to: "/jobs", cta: "Browse opportunities" },
  { title: "For people hiring", items: services.slice(4, 6), to: "/freelancers", cta: "Find a freelancer" },
];
const referral = services[6];

const MATCHING_STEPS = [
  { title: "Send a request", text: "Describe the work you need done. Add a budget and timeline if you have them." },
  { title: "We look for people", text: "GoFind picks out freelancers whose skills suit your project." },
  { title: "Get our reply", text: "We reply by email, and you decide what happens next." },
];

export default function Services() {
  return (
    <div className="co">
      <header className="co-hero">
        <div className="container">
          <h1>Our services</h1>
          <p>Whether you are looking for work, looking for talent, or looking to hire for a project, GoFind makes it simple.</p>
          <div className="co-actions">
            <Link to="/signup" className="btn">Get started free</Link>
            <Link to="/contact" className="btn btn-outline">Send an enquiry</Link>
          </div>
        </div>
      </header>

      {GROUPS.map((g) => (
        <section className="container co-block co-service" key={g.title}>
          <div>
            <h2>{g.title}</h2>
            <Link to={g.to}>{g.cta} &rarr;</Link>
          </div>
          <div className="co-list">
            {g.items.map((s) => (
              <article key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="container co-block">
        <h2>Let GoFind find your freelancer</h2>
        <p>Too busy to search? Tell us what you need and we will look for you.</p>
        <ol className="co-steps">
          {MATCHING_STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="co-actions">
          <Link to="/contact?request=matching" className="btn">Send a request</Link>
        </div>
      </section>

      <section className="co-band co-end">
        <div className="container">
          <h2>{referral.title}</h2>
          <p>{referral.text}</p>
          <div className="co-actions">
            <Link to="/signup" className="btn">Create your account</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
