import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import Avatar from "./Avatar";
import NewsletterForm from "./NewsletterForm";

export default function Layout() {
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false); // mobile menu
  const [accountOpen, setAccountOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const accountRef = useRef(null);

  useEffect(() => {
    if (!session) {
      setUnread(0);
      return;
    }
    let cancelled = false;

    const check = () => {
      supabase.rpc("unread_message_count").then(({ data, error }) => {
        if (!cancelled && !error) setUnread(data || 0);
      });
    };

    check(); // on mount, and again whenever the page changes
    const interval = setInterval(check, 10000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
    // re-check right after visiting Messages, so the badge clears quickly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, location.pathname]);

  useEffect(() => {
    function onClick(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setAccountOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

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

          <nav className={open ? "open" : ""}>
            <div className="gfm-nav-primary" onClick={() => setOpen(false)}>
              <NavLink to="/" end>Home</NavLink>
              <NavLink to="/jobs">Jobs</NavLink>
              <NavLink to="/freelancers">Freelancers</NavLink>
              <NavLink to="/services">Services</NavLink>
              <NavLink to="/about">About</NavLink>
              <NavLink to="/contact">Contact</NavLink>
            </div>

            <div className="gfm-nav-utility">
              {session ? (
                <>
                  {profile?.role === "employer" && (
                    <NavLink to="/post-job" className="gfm-cta" onClick={() => setOpen(false)}>
                      Post a job
                    </NavLink>
                  )}
                  <NavLink to="/messages" className="gfm-icon-link" onClick={() => setOpen(false)}>
                    <span className="gfm-icon-wrap">
                      <MessageIcon />
                      {unread > 0 && (
                        <span className="gfm-badge">{unread > 9 ? "9+" : unread}</span>
                      )}
                    </span>
                    <span className="gfm-icon-link-label">
                      Messages{unread > 0 ? ` (${unread > 9 ? "9+" : unread})` : ""}
                    </span>
                  </NavLink>

                  <div className="gfm-account" ref={accountRef}>
                    <button
                      type="button"
                      className="gfm-account-trigger"
                      aria-expanded={accountOpen}
                      onClick={() => setAccountOpen((v) => !v)}
                    >
                      <Avatar path={profile?.avatar_path} name={profile?.full_name} size={28} />
                      <span>{profile?.full_name || "Account"}</span>
                      <Chevron />
                    </button>

                    {accountOpen && (
                      <div className="gfm-account-menu" role="menu">
                        <Link to="/dashboard" role="menuitem" onClick={() => { setAccountOpen(false); setOpen(false); }}>
                          Dashboard
                        </Link>
                        {profile?.is_admin && (
                          <Link to="/admin" role="menuitem" onClick={() => { setAccountOpen(false); setOpen(false); }}>
                            Admin
                          </Link>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          className="gfm-account-signout"
                          onClick={() => {
                            setAccountOpen(false);
                            setOpen(false);
                            signOut();
                            navigate("/");
                          }}
                        >
                          Sign out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <NavLink to="/login" onClick={() => setOpen(false)}>Log in</NavLink>
                  <NavLink to="/signup" className="gfm-cta" onClick={() => setOpen(false)}>
                    Sign up
                  </NavLink>
                </>
              )}
            </div>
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

function MessageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4.2 3.15A.5.5 0 0 1 3 21.25V6.5a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Chevron() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ marginLeft: 2 }}>
      <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}