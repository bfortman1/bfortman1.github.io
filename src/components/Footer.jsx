import React from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from './Logo';
import ThemeSwitch from './ThemeSwitch';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div className="site-footer__brand">
          <LogoMark size={40} />
          <p className="site-footer__tag">…your world, simple.</p>
        </div>
        <nav className="site-footer__col" aria-label="Explore">
          <h2 className="site-footer__heading">Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/lab">Lab</Link>
          <Link to="/about">About</Link>
        </nav>
        <nav className="site-footer__col" aria-label="Legal">
          <h2 className="site-footer__heading">Legal</h2>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-conditions">Terms &amp; Conditions</Link>
        </nav>
        <div className="site-footer__col">
          <h2 className="site-footer__heading">Appearance</h2>
          <ThemeSwitch />
        </div>
      </div>
      <div className="wrap site-footer__base">
        <span>© {new Date().getFullYear()} Ampersand-Interactive</span>
        <span>Made with care, and an ampersand.</span>
      </div>
    </footer>
  );
}
