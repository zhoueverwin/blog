import { Post } from '@/api/supabaseEntities';

const generateSitemap = async (baseUrl = 'https://yourblog.com') => {
  const pages = [
    { url: '/', priority: '1.0', changefreq: 'daily' },
    { url: '/about', priority: '0.8', changefreq: 'monthly' },
    { url: '/blog', priority: '0.9', changefreq: 'weekly' },
    { url: '/book-reviews', priority: '0.8', changefreq: 'weekly' },
    { url: '/podcasts', priority: '0.7', changefreq: 'weekly' },
    { url: '/videos', priority: '0.7', changefreq: 'weekly' }
  ];

  try {
    // Fetch all published posts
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

    return sitemap;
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

    return fallbackSitemap;
  }
};

export default generateSitemap;