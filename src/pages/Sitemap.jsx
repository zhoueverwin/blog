import React, { useEffect, useState } from 'react';
import { generateSitemap } from '@/utils/sitemapGenerator';

export default function Sitemap() {
  const [sitemap, setSitemap] = useState('');

  useEffect(() => {
    const generateSitemapContent = async () => {
      try {
        const sitemapContent = await generateSitemap();
        setSitemap(sitemapContent);
      } catch (error) {
        console.error('Error generating sitemap:', error);
      }
    };

    generateSitemapContent();
  }, []);

  // Return XML content
  return (
    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
      {sitemap}
    </pre>
  );
}
