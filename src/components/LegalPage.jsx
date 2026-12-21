import { useEffect, useState } from "react";
import "./legal.css";

export default function LegalPage({ title, updated, intro, summary, sections }) {
  const [active, setActive] = useState(sections[0]?.id);

  // Highlight the section being read
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!("IntersectionObserver" in window) || els.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [sections]);

  const toc = (
    <ol>
      {sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className={active === s.id ? "lp-on" : ""}>
            <span>{i + 1}</span>{s.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <header className="lp-hero">
        <div className="container lp-wrap">
          <span className="lp-meta">Last updated: {updated}</span>
          <h1>{title}</h1>
          <p className="lp-intro">{intro}</p>
          <button type="button" className="lp-print" onClick={() => window.print()}>Print this page</button>
        </div>
      </header>

      <div className="container lp-wrap lp-layout">
        <aside className="lp-toc" aria-label="On this page">
          <p className="lp-toc-title">On this page</p>
          {toc}
        </aside>

        <div className="lp-main">
          <details className="lp-toc-mobile">
            <summary>On this page</summary>
            {toc}
          </details>

          {summary && <div className="lp-summary">{summary}</div>}

          {sections.map((s, i) => (
            <section className="lp-section" id={s.id} key={s.id}>
              <h2><span className="lp-num">{i + 1}</span>{s.title}</h2>
              {s.content}
            </section>
          ))}

          <p className="lp-top"><a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Back to top</a></p>
        </div>
      </div>
    </>
  );
}
