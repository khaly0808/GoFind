import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow" style={{ textAlign: "center" }}>
        <h1>Page not found</h1>
        <p className="muted">
          The address may be mistyped, or the page may have moved.
        </p>
        <p style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="btn" to="/">Go to home</Link>
          <Link className="btn btn-outline" to="/jobs">Browse opportunities</Link>
        </p>
      </div>
    </section>
  );
}
