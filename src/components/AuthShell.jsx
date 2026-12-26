import "./auth.css";

// Shared layout for sign up, log in and the password pages.
export default function AuthShell({ title, intro, sideTitle, points, children }) {
  return (
    <section className="au">
      <div className="container au-card">
        <div className="au-main">
          <h1>{title}</h1>
          {intro && <p className="au-intro">{intro}</p>}
          {children}
        </div>
        <aside className="au-side">
          <h2>{sideTitle}</h2>
          <ul>
            {points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
