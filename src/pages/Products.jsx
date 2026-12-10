import React, { useRef, useState } from 'react';
import Button from '../components/Button';
import Reveal from '../components/Reveal';
import productsData from '../content/products.json';

/** Product artwork you can boop. */
function BoopableArt({ product }) {
  const [boops, setBoops] = useState([]);
  const id = useRef(0);
  const boop = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - r.left : r.width / 2;
    const y = e.clientY ? e.clientY - r.top : r.height / 2;
    const key = id.current++;
    setBoops((b) => [...b.slice(-5), { key, x, y }]);
    setTimeout(() => setBoops((b) => b.filter((p) => p.key !== key)), 900);
  };
  return (
    <button type="button" className="boopable" onClick={boop} aria-label={`Boop the ${product.name} artwork`}>
      <img src={product.image} alt={product.imageAlt} width="512" height="512" className="app-art" />
      {boops.map((b) => (
        <span key={b.key} className="boop-pop" style={{ left: b.x, top: b.y }} aria-hidden="true">
          Boop!
        </span>
      ))}
    </button>
  );
}

function ProductSection({ product }) {
  return (
    <article className="product" aria-labelledby={`${product.id}-title`}>
      <div className="product__hero billboard--boopers">
        <div className="wrap product__grid">
          <div className="product__copy">
            <p className="eyebrow hero__in" style={{ '--d': 0 }}>
              {product.platform}
            </p>
            <h1 id={`${product.id}-title`} className="display hero__in" style={{ '--d': 1 }}>
              {product.name}
            </h1>
            <p className="lede hero__in" style={{ '--d': 2 }}>
              {product.tagline}
            </p>
            <p className="hero__in" style={{ '--d': 3 }}>
              {product.summary}
            </p>
            <div className="actions hero__in" style={{ '--d': 4 }}>
              <Button href={product.link} external>
                {product.linkText}
              </Button>
            </div>
          </div>
          <div className="product__media hero__in" style={{ '--d': 2 }}>
            <BoopableArt product={product} />
            <p className="caption">Go on, give it a boop.</p>
          </div>
        </div>
      </div>

      <div className="wrap product__detail">
        <Reveal as="p" className="statement">
          {product.description}
        </Reveal>
        <ul className="features">
          {product.features.map((f, i) => (
            <Reveal as="li" key={f.title} className="feature" delay={i * 90}>
              <h2>{f.title}</h2>
              <p>{f.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function Products() {
  return (
    <>
      {productsData.products.map((product) => (
        <ProductSection key={product.id} product={product} />
      ))}
      <section className="closer closer--small">
        <Reveal className="wrap">
          <p className="closer__line">
            More is <em>on the way.</em>
          </p>
          <p className="closer__sub">Get an early look at what we’re building next in the Lab.</p>
          <div className="actions actions--center">
            <Button to="/lab">Visit the Lab</Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
