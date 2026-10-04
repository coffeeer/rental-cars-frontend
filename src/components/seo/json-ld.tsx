import React from 'react';

// Structured data (schema.org) helps Google understand the page and show rich results
const JsonLd = ({ data }: { data: Record<string, unknown> }) => (
  <script
    type="application/ld+json"
    // Escape "<" so user-entered content can't close the script tag
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, '\\u003c'),
    }}
  />
);

export default JsonLd;
