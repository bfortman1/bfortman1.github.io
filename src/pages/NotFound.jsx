import React from 'react';
import Button from '../components/Button';
import { LogoMark } from '../components/Logo';

export default function NotFound() {
  return (
    <section className="wrap not-found">
      <LogoMark size={120} draw />
      <h1 className="headline">This page took a wrong turn.</h1>
      <p className="lede">The link may be old, or the page may have moved.</p>
      <div className="actions actions--center">
        <Button to="/">Back to home</Button>
      </div>
    </section>
  );
}
