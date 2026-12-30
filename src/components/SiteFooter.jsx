import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { SITE_CONTACT } from "../data/siteContact";
import NewsletterForm from "./NewsletterForm";
import "./site-footer.css";

// Work screens and short forms get the slim footer. Messages gets none.
const SLIM = ["request-talent", "login", "signup", "forgot-password", "reset-password", "post-job", "dashboard", "notifications", "admin"];

export default function SiteFooter() {
  const section = useLocation().pathname.split("/")[1];
  const { session } = useAuth();
  if (section === "messages") return null;

  const legal = (
    <div className="container copy sf-legal">
      <span>© {new Date().getFullYear()} GoFind. All rights reserved.</span>
      <span><Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link></span>
    </div>
  );
  if (SLIM.includes(section)) return <footer className="site-footer sf-slim">{legal}</footer>;

  const c = SITE_CONTACT;
  const column = (title, links) => (
    <nav aria-label={title}>
      <strong>{title}</strong>
      {links.map(([to, label]) => <p key={label}><Link to={to}>{label}</Link></p>)}
    </nav>
  );

  return (
    <footer className="site-footer">
      <div className="container sf-grid">
        {column("Hire talent", [["/request-talent", "Request talent"], ["/freelancers", "Browse freelancers"], ["/post-job", "Post an opportunity"]])}
        {column("Find work", [["/jobs", "Browse jobs"], session ? ["/dashboard", "Your profile"] : ["/signup", "Create a profile"]])}
        {column("Company", [["/about", "About"], ["/services", "Services"], ["/contact", "Contact"]])}
        <div className="sf-news">
          <strong>Stay updated</strong>
          <NewsletterForm />
        </div>
      </div>
      <div className="container sf-contact">
        <span><strong>GoFind</strong> · Connecting talent with opportunity.</span>
        <span className="sf-reach">
          {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
          {c.phone && <a href={`tel:${c.phone}`}>{c.phoneDisplay || c.phone}</a>}
        </span>
      </div>
      {legal}
    </footer>
  );
}
