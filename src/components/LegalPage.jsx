import React from 'react';

const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Shared layout for legal documents: readable column with a sticky contents list. */
export default function LegalPage({ title, updated, intro, sections }) {
  return (
    <article className="wrap legal">
      <header className="legal__head">
        <p className="eyebrow">Legal</p>
        <h1 className="headline">{title}</h1>
        <p className="legal__updated">
          Last updated <time>{updated}</time>
        </p>
      </header>
      <div className="legal__grid">
        <nav className="legal__toc" aria-label="On this page">
          <p className="legal__toc-title">On this page</p>
          <ol>
            {sections.map((s) => (
              <li key={s.heading}>
                <a href={`#${slug(s.heading)}`}>{s.heading}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="legal__body">
          <p className="lede">{intro}</p>
          {sections.map((s) => (
            <section key={s.heading} id={slug(s.heading)}>
              <h2>{s.heading}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
