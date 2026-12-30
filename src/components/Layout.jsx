import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/AuthContext";
import Avatar from "./Avatar";
import "./header-polish.css";
import "./header-fixes.css";
import NewsletterForm from "./NewsletterForm";
import { SITE_CONTACT } from "../data/siteContact";
import { NoticeBell } from "./Notices";
import { authState } from "../lib/authState";

export default function Layout() {
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false); // desktop dropdown only
  const [unread, setUnread] = useState(0);
  const [query, setQuery] = useState("");
  const accountRef = useRef(null);

  const closeAll = () => {
    setDrawerOpen(false);
    setAccountOpen(false);
  };

  // Unread badge: check on load, on every page change, and every 10s.
  useEffect(() => {
    if (!session) {
      setUnread(0);
      return;
    }
    let cancelled = false;
        const check = () => {
      supabase.rpc("mark_messages_delivered").then(() => {});
      supabase.rpc("unread_message_count").then(({ data, error }) => {
        if (!cancelled && !error) setUnread(data || 0);
      });
    };
    check();
    const interval = setInterval(check, 10000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, location.pathname]);

  // Close the desktop account dropdown on outside click / Escape.
  useEffect(() => {
    function onClick(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") closeAll();
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
    // Start every new page at the top (unless the link points to a section).
  useEffect(() => {
    if (location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  // Lock page scroll while the mobile drawer is open.
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Close the drawer automatically whenever the route changes.
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/jobs?q=${encodeURIComponent(q)}` : "/jobs");
    setDrawerOpen(false);
  };
  const badgeText = unread > 9 ? "9+" : unread;

  return (
    <>
      <header className="site-header">
        <div className="container gfm-header-row">
          <Link to="/" className="brand" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/logo.png" alt="" style={{ height: 34, width: "auto", display: "block" }} />
            <span>GoFind</span>
          </Link>

          {location.pathname === "/" && (
            <form onSubmit={submitSearch} className="gfm-search gfm-desktop-search">
              <SearchIcon />
              <input
                type="search"
                placeholder="Search jobs, freelancers"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search jobs and freelancers"
              />
            </form>
          )}

          <div className="gfm-mobile-icons">
            {session && <NoticeBell />}
            {session && (
              <NavLink to="/messages" className="gfm-icon-wrap" aria-label="Messages">
                <SendIcon />
                {unread > 0 && <span className="gfm-badge">{badgeText}</span>}
              </NavLink>
            )}
            <button
              type="button"
              className="menu-btn"
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              {drawerOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>

          <nav className={drawerOpen ? "open" : ""}>
            {/* Mobile-only: account summary, leads the drawer */}
            {session ? (
              <div className="gfm-mobile-account">
                <div className="gfm-mobile-account-row">
                  <Avatar path={profile?.avatar_path} name={profile?.full_name} size={38} />
                  <div>
                    <div className="gfm-mobile-account-name">{profile?.full_name || "Account"}</div>
                    <div className="gfm-mobile-account-role">
                      {ROLE_LABEL[profile?.role] || "Member"}
                      {profile?.is_admin ? " · Admin" : ""}
                    </div>
                  </div>
                </div>
                <div className="gfm-mobile-account-actions">
                  <Link to="/dashboard" onClick={closeAll}>Dashboard</Link>
                  {profile?.is_admin && <Link to="/admin" onClick={closeAll}>Admin</Link>}
                  <button type="button" className="gfm-signout" onClick={() => { closeAll(); signOut(); navigate("/"); }}>
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <div className="gfm-mobile-guest">
                <NavLink to="/login" state={authState(location)} onClick={closeAll}>Log in</NavLink>
                <NavLink to="/signup" state={authState(location)} className="gfm-cta" onClick={closeAll}>Sign up</NavLink>
              </div>
            )}

            <div className="gfm-nav-primary" onClick={closeAll}>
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
                    <NavLink to="/post-job" className="gfm-cta" onClick={closeAll}>Post a job</NavLink>
                  )}
                  <NoticeBell className="gfm-desktop-only" />
                  <NavLink to="/messages" className="gfm-icon-link gfm-desktop-only" onClick={closeAll}>
                    <span className="gfm-icon-wrap">
                      <SendIcon />
                      {unread > 0 && <span className="gfm-badge">{badgeText}</span>}
                    </span>
                    <span className="gfm-icon-link-label">Messages</span>
                  </NavLink>

                  <div className="gfm-account gfm-desktop-only" ref={accountRef}>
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
                        <Link to="/dashboard" role="menuitem" onClick={closeAll}>Dashboard</Link>
                        {profile?.is_admin && (
                          <Link to="/admin" role="menuitem" onClick={closeAll}>Admin</Link>
                        )}
                        <button type="button" role="menuitem" className="gfm-account-signout" onClick={() => { closeAll(); signOut(); navigate("/"); }}>
                          Sign out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="gfm-desktop-only" style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <NavLink to="/login" state={authState(location)}>Log in</NavLink>
                  <NavLink to="/signup" state={authState(location)} className="gfm-cta">Sign up</NavLink>
                </div>
              )}
            </div>
          </nav>

          {drawerOpen && <div className="gfm-backdrop" onClick={closeAll} aria-hidden="true" />}
        </div>

        {/* Mobile-only search row — homepage only, so it doesn't repeat on every page */}
        {location.pathname === "/" && (
          <div className="container gfm-mobile-search-row">
            <form onSubmit={submitSearch} className="gfm-search">
              <SearchIcon />
              <input
                type="search"
                placeholder="Search jobs, freelancers"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search jobs and freelancers"
              />
            </form>
          </div>
        )}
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
            {SITE_CONTACT.email && (<p><a href={`mailto:${SITE_CONTACT.email}`}>{SITE_CONTACT.email}</a></p>)}
            {SITE_CONTACT.phone && (<p><a href={`tel:${SITE_CONTACT.phone}`}>{SITE_CONTACT.phoneDisplay || SITE_CONTACT.phone}</a></p>)}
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

const ROLE_LABEL = {
  client: "Client",
  employer: "Employer",
  freelancer: "Freelancer",
  jobseeker: "Career Seeker",
};

function SendIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M21 3 3 10.5l7.5 2.5m10.5-10-4 17-6-7m10-10-10 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path d="m21 21-4.3-4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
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