import React, { useState } from 'react';
import Reveal from '../components/Reveal';
import { LAB_ART } from '../art/labArtMap';
import labData from '../content/lab.json';

const experiments = labData.experiments;
const FILTERS = ['All', ...Array.from(new Set(experiments.map((e) => e.genre)))];

export default function Lab() {
  const [filter, setFilter] = useState('All');
  const shown = experiments.filter((e) => filter === 'All' || e.genre === filter);

  return (
    <>
      <section className="wrap page-head">
        <p className="eyebrow hero__in" style={{ '--d': 0 }}>The Lab</p>
        <h1 className="display hero__in" style={{ '--d': 1 }}>
          Unfinished, <em>on purpose.</em>
        </h1>
        <p className="lede hero__in" style={{ '--d': 2 }}>
          Prototypes and playable experiments from the studio. Some will grow into full games; some are here just because they
          were fun to make. Expect rough edges.
        </p>
      </section>

      <section className="wrap lab" aria-label="Experiments">
        <div className="filters" role="group" aria-label="Filter by genre">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className="chip"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
              <span className="chip__count">
                {f === 'All' ? experiments.length : experiments.filter((e) => e.genre === f).length}
              </span>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          Showing {shown.length} {shown.length === 1 ? 'experiment' : 'experiments'}
        </p>

        <ul className="lab__grid">
          {shown.map((e, i) => {
            const Art = LAB_ART[e.id];
            return (
              <Reveal as="li" key={e.id} className="lab-card" delay={i * 80}>
                <a href={e.url} className="lab-card__link" aria-describedby={`${e.id}-meta`}>
                  <div className="lab-card__art">{Art && <Art />}</div>
                  <div className="lab-card__body">
                    <div className="lab-card__tags">
                      <span className="tag">{e.genre}</span>
                      <span className="tag tag--status">{e.status}</span>
                    </div>
                    <h2 className="lab-card__title">{e.title}</h2>
                    <p>{e.summary}</p>
                    <dl id={`${e.id}-meta`} className="lab-card__meta">
                      <div>
                        <dt>Plays on</dt>
                        <dd>{e.device}</dd>
                      </div>
                      <div>
                        <dt>Controls</dt>
                        <dd>{e.controls}</dd>
                      </div>
                    </dl>
                    <span className="lab-card__cta">
                      Play in your browser <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </ul>
      </section>
    </>
  );
}
