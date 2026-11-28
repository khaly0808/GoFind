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
                {profile?.role === "employer" && <NavLink to="/post-job">Post a job</NavLink>}
                {profile?.is_admin && <NavLink to="/admin">Admin</NavLink>}
                <NavLink to="/dashboard">{profile?.full_name || "Dashboard"}</NavLink>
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
