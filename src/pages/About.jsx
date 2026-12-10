import React from 'react';
import Button from '../components/Button';
import Reveal from '../components/Reveal';
import Untangle from '../components/Untangle';
import { PRINCIPLES } from '../content/site';

export default function About() {
  return (
    <>
      <section className="wrap page-head">
        <p className="eyebrow hero__in" style={{ '--d': 0 }}>About</p>
        <h1 className="display hero__in" style={{ '--d': 1 }}>
          We turn complexity into <em>purposeful simplicity.</em>
        </h1>
      </section>

      <section className="wrap about-split">
        <div className="about-split__text">
          <Reveal as="p" className="lede">
            Ampersand-Interactive designs and builds software, and games, that solve challenging problems with elegance and efficiency.
          </Reveal>
          <Reveal as="p" delay={80}>
            We bring design thinking, careful engineering and strategic insight together in one place. The result is work that is
            intuitive, scalable and built to last.
          </Reveal>
          <Reveal as="p" delay={160}>
            We don’t think complexity is something to avoid. It’s something to refine. Every project begins tangled; our job is to
            find the single line running through it.
          </Reveal>
        </div>
        <div className="about-split__art">
          <Untangle />
          <p className="caption">Scroll to see what we mean.</p>
        </div>
      </section>

      <section className="wrap principles principles--about" aria-labelledby="how-title">
        <Reveal>
          <h2 id="how-title" className="section-title">
            How we work
          </h2>
        </Reveal>
        <ol className="principles__list">
          {PRINCIPLES.map((p, i) => (
            <Reveal as="li" key={p.title} className="principle" delay={i * 90}>
              <span className="principle__num">0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="closer closer--small">
        <Reveal className="wrap">
          <p className="closer__line">
            The ampersand is a promise: <em>and</em>, not <em>or</em>.
          </p>
          <p className="closer__sub">Powerful and simple. Thoughtful and fun. Built for today and ready for tomorrow.</p>
          <div className="actions actions--center">
            <Button to="/products">See our work</Button>
            <Button to="/lab" variant="ghost">
              Visit the Lab
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
