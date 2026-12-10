import React from 'react';
import { Link } from 'react-router-dom';
import AmpersandField from '../components/AmpersandField';
import Button from '../components/Button';
import Reveal from '../components/Reveal';
import { FogIslesArt } from '../art/LabArt';
import { LogoMark } from '../components/Logo';
import productsData from '../content/products.json';
import labData from '../content/lab.json';
import { PRINCIPLES } from '../content/site';

export default function Home() {
  const featured = productsData.products[0];
  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <p className="eyebrow hero__in" style={{ '--d': 0 }}>Ampersand-Interactive</p>
            <h1 className="display hero__in" style={{ '--d': 1 }}>
              Complexity, <em>refined.</em>
            </h1>
            <p className="lede hero__in" style={{ '--d': 2 }}>
              We make games and software that feel effortless, because the hard parts were handled first.
            </p>
            <div className="actions hero__in" style={{ '--d': 3 }}>
              <Button to="/products">Explore our games</Button>
              <Button to="/lab" variant="ghost">
                Visit the Lab
              </Button>
            </div>
          </div>
          <div className="hero__art">
            <AmpersandField />
            <p className="hint" aria-hidden="true">
              <span className="hint__dot" /> Move through it · press and hold to scatter
            </p>
          </div>
        </div>
      </section>

      <section className="billboard billboard--boopers" aria-labelledby="featured-title">
        <Reveal className="billboard__copy">
          <p className="eyebrow">Now on the App Store</p>
          <h2 id="featured-title" className="headline">
            {featured.name}
          </h2>
          <p className="lede">{featured.tagline}</p>
          <div className="actions actions--center">
            <Button to="/products">Learn more</Button>
            <Button href={featured.link} variant="ghost" external>
              Download
            </Button>
          </div>
        </Reveal>
        <Reveal className="billboard__media" delay={120}>
          <div className="boop-orbit" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <img src={featured.image} alt={featured.imageAlt} width="512" height="512" className="app-art" loading="lazy" />
        </Reveal>
      </section>

      <section className="wrap tiles" aria-label="More from the studio">
        <Reveal as={Link} to="/lab" className="tile tile--dark">
          <div className="tile__copy">
            <p className="eyebrow">The Lab</p>
            <h2 className="tile__title">Unfinished, on purpose.</h2>
            <p>
              {labData.experiments.length} playable prototypes from the studio, straight to your browser.
            </p>
            <span className="tile__cta">Play the prototypes</span>
          </div>
          <div className="tile__art">
            <FogIslesArt />
          </div>
        </Reveal>
        <Reveal as={Link} to="/about" className="tile tile--accent" delay={100}>
          <div className="tile__copy">
            <p className="eyebrow">Our approach</p>
            <h2 className="tile__title">Refine it. Don’t avoid it.</h2>
            <p>Complexity isn’t the enemy. It’s the raw material.</p>
            <span className="tile__cta">How we work</span>
          </div>
          <div className="tile__art tile__art--mark">
            <LogoMark size={180} draw />
          </div>
        </Reveal>
      </section>

      <section className="wrap principles" aria-labelledby="principles-title">
        <Reveal>
          <h2 id="principles-title" className="section-title">
            Three ideas behind <em>everything</em> we ship.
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

      <section className="closer">
        <Reveal className="wrap">
          <p className="closer__line">
            …your world, <em>simple.</em>
          </p>
          <div className="actions actions--center">
            <Button to="/products">See what we’ve made</Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
