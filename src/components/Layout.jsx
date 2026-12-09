import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import Avatar from "./Avatar";
import NewsletterForm from "./NewsletterForm";

export default function Layout() {
  const { session, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Link
            to="/"
            className="brand"
            style={{ display: "flex", alignItems: "center", gap: 10 }}
          >
            <img
              src="/logo.png"
              alt=""
              style={{ height: 34, width: "auto", display: "block" }}
            />
            <span>GoFind</span>
          </Link>

          <button
            className="menu-btn"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>

          <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/jobs">Jobs</NavLink>
            <NavLink to="/freelancers">Freelancers</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            {session ? (
              <>
                {profile?.role === "employer" && <NavLink to="/post-job">Post a job</NavLink>}
                <NavLink to="/messages">Messages</NavLink>
                {profile?.is_admin && <NavLink to="/admin">Admin</NavLink>}
                <NavLink to="/dashboard" className="nav-user">
                  <Avatar path={profile?.avatar_path} name={profile?.full_name} size={28} />
                  {profile?.full_name || "Dashboard"}
                </NavLink>
                <button className="link-btn" onClick={signOut}>Sign out</button>
              </>
            ) : (
              <>
                <NavLink to="/login">Log in</NavLink>
                <NavLink to="/signup" className="nav-cta">Sign up</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <strong>GoFind</strong>
            <p className="muted">Connecting talent with opportunity.</p>
          </div>
          <div>
            <strong>Explore</strong>
            <p><Link to="/jobs">Jobs</Link></p>
            <p><Link to="/freelancers">Freelancers</Link></p>
            <p><Link to="/services">Services</Link></p>
          </div>
          <div>
            <strong>Contact</strong>
            <p><a href="mailto:jeyaustin09@gmail.com">jeyaustin09@gmail.com</a></p>
            <p><a href="tel:+2347073644531">0707 364 4531</a></p>
            <p><Link to="/contact">Send an enquiry</Link></p>
          </div>
          <div>
            <strong>Stay updated</strong>
            <NewsletterForm />
          </div>
        </div>
        <div className="container copy">
          © {new Date().getFullYear()} GoFind. All rights reserved. ·{" "}
          <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
        </div>
      </footer>
    </>
  );
}
