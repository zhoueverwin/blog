# SEO & Google Analytics Setup Guide

## Google Analytics Setup

### 1. Create Google Analytics Account
1. Go to [Google Analytics](https://analytics.google.com/)
2. Create a new property for your website
3. Get your Measurement ID (starts with `G-`)

### 2. Configure Environment Variables
Update your `.env` file:

```bash
# Google Analytics
VITE_GA_TRACKING_ID=G-YOUR_ACTUAL_ID_HERE
VITE_GOOGLE_SITE_VERIFICATION=your-actual-verification-code
```

### 3. Verify Setup
Run the build process to inject the GA code:
```bash
npm run build
```

## Google Search Console Setup

### 1. Verify Website Ownership
1. Go to [Google Search Console](https://search.google.com/search-console/)
2. Add your property (`https://zhoueverwin.com`)
3. Use HTML tag verification method
4. Copy the verification code

### 2. Update Environment Variable
```bash
VITE_GOOGLE_SITE_VERIFICATION=content-from-html-tag
```

## SEO Best Practices Implemented

### ✅ Meta Tags
- Dynamic title tags (optimized for length)
- Meta descriptions for each page
- Keyword optimization
- Open Graph tags for social sharing
- Twitter Card tags

### ✅ Structured Data
- JSON-LD schema markup
- Article schema for blog posts
- Website schema for homepage
- Breadcrumb schema for navigation
- Author and publisher information

### ✅ Technical SEO
- Canonical URLs
- Robot directives
- Language and locale tags
- Mobile responsiveness
- Fast loading times (Vite optimized)

### ✅ Content Optimization
- Clean URL slugs
- Heading hierarchy (H1, H2, H3)
- Image alt texts
- Internal linking
- XML sitemap generation

## Testing Your SEO

### 1. Build and Test Locally
```bash
npm run build:seo
npm run preview
```

### 2. Validate Structured Data
Use [Google's Rich Results Test](https://search.google.com/test/rich-results)

### 3. Check Meta Tags
Use browser developer tools to inspect meta tags

### 4. Monitor Google Search Console
- Check indexing status
- Monitor search performance
- Fix crawl errors

## Advanced SEO Features

### Dynamic Meta Tags
Each page can override:
- Title
- Description
- Keywords
- Open Graph image
- Canonical URL
- Structured data

### Article-Specific SEO
Blog posts automatically get:
- Article schema markup
- Publication dates
- Author information
- Category/tag metadata
- Breadcrumb navigation

### Social Media Optimization
- Facebook Open Graph tags
- Twitter Card tags
- Image optimization for social sharing
- Social media profile links

## Troubleshooting

### GA Not Tracking?
1. Check if `VITE_GA_TRACKING_ID` is set correctly
2. Verify the GA script is in the built HTML
3. Check browser console for errors

### Search Console Not Verifying?
1. Ensure `VITE_GOOGLE_SITE_VERIFICATION` is set
2. Rebuild and redeploy the site
3. Check if meta tag appears in page source

### Pages Not Indexing?
1. Check robots.txt
2. Verify canonical URLs
3. Ensure pages return 200 status

## Performance Monitoring

Use Google Analytics to track:
- Page views and user engagement
- Traffic sources
- User behavior flow
- Conversion rates
- Site speed metrics

## Regular Maintenance

1. **Monthly**: Check Search Console for errors
2. **Quarterly**: Update sitemap with new content
3. **Bi-annually**: Review and update meta descriptions
4. **Annually**: Audit structured data and technical SEO