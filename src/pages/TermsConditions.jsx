import React from 'react';
import LegalPage from '../components/LegalPage';

const sections = [
  {
    heading: 'Use of the Site',
    body: (
      <ul>
        <li>You may use our products and this site for lawful purposes only.</li>
        <li>You may not use our products or this site to engage in any activity that is illegal or infringes on the rights of others.</li>
      </ul>
    ),
  },
  {
    heading: 'Intellectual Property',
    body: (
      <p>
        All content on this site, including text, graphics, logos, and images, is the property of Ampersand-Interactive or its
        licensors and is protected by copyright laws. You may not reproduce, distribute, or create derivative works without our
        written permission.
      </p>
    ),
  },
  {
    heading: 'Disclaimer',
    body: <p>This website is provided "as is" without warranties of any kind. We do not guarantee the accuracy or completeness of any information on the site.</p>,
  },
  {
    heading: 'Limitation of Liability',
    body: <p>Ampersand-Interactive is not liable for any damages arising from your use of our products or this site.</p>,
  },
  {
    heading: 'Changes to These Terms',
    body: <p>We may update these Terms &amp; Conditions at any time. Changes will be posted on this page with an updated effective date.</p>,
  },
];

export default function TermsConditions() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="June 15, 2025"
      intro="Welcome to Ampersand-Interactive. By using our products or accessing our website, you agree to be bound by these Terms & Conditions. Please read them carefully."
      sections={sections}
    />
  );
}
