import React from 'react';
import LegalPage from '../components/LegalPage';

const sections = [
  {
    heading: 'Information We Collect',
    body: (
      <ul>
        <li>
          <strong>Personal Data:</strong> We may collect personal information such as your name, email address, and any other
          information you voluntarily provide via our contact form.
        </li>
        <li>
          <strong>Usage Data:</strong> We may collect information about how you access and use the website (e.g., IP address,
          browser type, pages visited).
        </li>
      </ul>
    ),
  },
  {
    heading: 'How We Use Your Information',
    body: (
      <ul>
        <li>To respond to inquiries and provide customer support</li>
        <li>To improve our website and services</li>
        <li>To comply with legal obligations</li>
      </ul>
    ),
  },
  {
    heading: 'Cookies',
    body: (
      <p>
        We may use cookies and similar tracking technologies to enhance your experience on our site. You can disable cookies in
        your browser settings.
      </p>
    ),
  },
  {
    heading: 'Disclosure of Your Information',
    body: <p>We do not sell or share your personal information with third parties except as required by law or to protect our rights.</p>,
  },
  {
    heading: 'Security',
    body: <p>We implement reasonable measures to protect your information, but no method of transmission over the Internet is 100% secure.</p>,
  },
  {
    heading: 'Links to Other Sites',
    body: <p>Our website may contain links to third-party sites. We are not responsible for their privacy practices.</p>,
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="June 15, 2025"
      intro={
        'Ampersand-Interactive ("we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website.'
      }
      sections={sections}
    />
  );
}
