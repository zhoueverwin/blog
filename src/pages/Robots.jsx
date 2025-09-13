import React from 'react';
import { generateRobotsTxt } from '@/utils/sitemapGenerator';

export default function Robots() {
  const robotsContent = generateRobotsTxt();

  return (
    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
      {robotsContent}
    </pre>
  );
}
