import { NavLink, Outlet, Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function Layout() {
  const { session, profile, signOut } = useAuth();

  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Link to="/" className="brand">GoFind</Link>
          <nav>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/jobs">Jobs</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            {session ? (
              <>
                <span className="muted">{profile?.full_name || "Account"}</span>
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
        <div className="container">© {new Date().getFullYear()} GoFind. All rights reserved.</div>
      </footer>
    </>
  );
}