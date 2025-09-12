import { writeFileSync } from 'fs';

async function generateSitemap() {
  const baseUrl = process.env.SITE_URL || 'https://yourblog.com';
  
  // Static pages - these will always exist
  const pages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/about', priority: '0.8', changefreq: 'monthly' },
    { url: '/blog', priority: '0.9', changefreq: 'weekly' },
    { url: '/book-reviews', priority: '0.8', changefreq: 'weekly' },
    { url: '/podcasts', priority: '0.7', changefreq: 'weekly' },
    { url: '/videos', priority: '0.7', changefreq: 'weekly' }
  ];

  // For dynamic posts, we'll create a basic sitemap without post data
  // In a real implementation, you'd fetch this from your database
  // or generate it during the build process with actual post data

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${pages.map(({ url, priority, changefreq }) => `
    <url>
      <loc>${baseUrl}${url}</loc>
      <priority>${priority}</priority>
      <changefreq>${changefreq}</changefreq>
      <lastmod>${new Date().toISOString()}</lastmod>
    </url>`).join('')}
</urlset>`;

  writeFileSync('dist/sitemap.xml', sitemap);
  console.log('Basic sitemap generated successfully at dist/sitemap.xml');
  console.log('Note: For dynamic post URLs, implement a database query in generate-sitemap.js');
}

generateSitemap().catch(console.error);