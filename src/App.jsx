import React, { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Products from './pages/Products';
import Lab from './pages/Lab';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import NotFound from './pages/NotFound';

const TITLES = {
  '/': 'Ampersand-Interactive: Complexity, refined.',
  '/about': 'About · Ampersand-Interactive',
  '/products': 'Products · Ampersand-Interactive',
  '/lab': 'Lab · Ampersand-Interactive',
  '/privacy-policy': 'Privacy Policy · Ampersand-Interactive',
  '/terms-conditions': 'Terms & Conditions · Ampersand-Interactive',
};

// GitHub Pages serves 404.html for unknown paths, which redirects to /?redirect=<path>.
function RedirectHandler() {
  const navigate = useNavigate();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get('redirect');
    if (redirect && redirect.startsWith('/')) {
      navigate(redirect, { replace: true });
    }
  }, [navigate]);
  return null;
}

function RouteEffects({ mainRef }) {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    document.title = TITLES[pathname] || 'Page not found · Ampersand-Interactive';
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    // Move focus to the new page so keyboard and screen reader users land at the top.
    if (mainRef.current) mainRef.current.focus({ preventScroll: true });
  }, [pathname, mainRef]);
  return null;
}

function Shell() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <RedirectHandler />
      <RouteEffects mainRef={mainRef} />
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} key={pathname} className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Products />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsConditions />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <Shell />
    </Router>
  );
}
