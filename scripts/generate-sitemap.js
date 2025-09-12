import { writeFileSync } from 'fs';
import { Post } from '../src/api/supabaseEntities.js';

async function generateSitemap() {
  const baseUrl = process.env.SITE_URL || 'https://yourblog.com';
  
  const pages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/about', priority: '0.8', changefreq: 'monthly' },
    { url: '/blog', priority: '0.9', changefreq: 'weekly' },
    { url: '/book-reviews', priority: '0.8', changefreq: 'weekly' },
    { url: '/podcasts', priority: '0.7', changefreq: 'weekly' },
    { url: '/videos', priority: '0.7', changefreq: 'weekly' }
  ];

  try {
    console.log('Fetching published posts for sitemap...');
    const posts = await Post.findMany({ status: 'published' });
    
    const postUrls = posts.map(post => ({
      url: `/post/${post.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: post.updated_at || post.created_at
    }));

    const allUrls = [...pages, ...postUrls];

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${allUrls.map(({ url, priority, changefreq, lastmod }) => `
    <url>
      <loc>${baseUrl}${url}</loc>
      <priority>${priority}</priority>
      <changefreq>${changefreq}</changefreq>
      ${lastmod ? `<lastmod>${new Date(lastmod).toISOString()}</lastmod>` : ''}
    </url>`).join('')}
</urlset>`;

    writeFileSync('dist/sitemap.xml', sitemap);
    console.log('Sitemap generated successfully at dist/sitemap.xml');
    
  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    // Fallback sitemap without posts
    const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${pages.map(({ url, priority, changefreq }) => `
    <url>
      <loc>${baseUrl}${url}</loc>
      <priority>${priority}</priority>
      <changefreq>${changefreq}</changefreq>
    </url>`).join('')}
</urlset>`;

    writeFileSync('dist/sitemap.xml', fallbackSitemap);
    console.log('Fallback sitemap generated without posts');
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  generateSitemap().catch(console.error);
}

export default generateSitemap;