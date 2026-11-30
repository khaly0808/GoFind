export default function LegalPage({ title, updated, intro, summary, sections }) {
  return (
    <>
      <header className="legal-hero">
        <div className="legal-inner">
          <span className="legal-meta">Last updated: {updated}</span>
          <h1>{title}</h1>
          <p className="lead">{intro}</p>
        </div>
      </header>

      <div className="legal-inner legal">
        {summary && <div className="notice ok">{summary}</div>}

        <nav className="legal-toc" aria-label="On this page">
          <h2>On this page</h2>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s) => (
          <section className="legal-section" id={s.id} key={s.id}>
            <h2>{s.title}</h2>
            {s.content}
          </section>
        ))}
      </div>
    </>
  );
}