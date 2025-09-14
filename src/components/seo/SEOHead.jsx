import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEOHead = ({
  title = 'Modern wisdom blog - ',
  description = 'Explore insightful articles, book reviews, podcasts, and videos on technology, ideas, and personal growth.',
  keywords = 'blog, technology, book reviews, podcasts, personal growth, insights',
  author = 'Zhou Everwin',
  image = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=630&fit=crop',
  url = 'https://zhoueverwin.com',
  type = 'website',
  publishedTime,
  modifiedTime,
  section,
  tags = [],
  canonicalUrl,
  noindex = false,
  nofollow = false,
  article = false
}) => {
  const siteName = 'ZhouEverwin Blog';
  const twitterHandle = '@zhoueverwin';
  
  // Clean and optimize title
  const cleanTitle = (title) => {
    if (!title || title === 'Modern wisdom blog - ') return 'ZhouEverwin Blog';
    
    return title
      .replace(/#+/g, '') // Remove hashtags
      .replace(/@\w+/g, '') // Remove @mentions
      .replace(/\s+/g, ' ') // Replace multiple spaces
      .replace(/[^\w\s\-.,!?]/g, '') // Remove special characters
      .trim();
  };
  
  const cleanedTitle = cleanTitle(title);
  const fullTitle = cleanedTitle.includes(siteName) ? cleanedTitle : `${cleanedTitle} | ${siteName}`;
  
  // Ensure title is not too long for SEO
  const optimizedTitle = fullTitle.length > 60 
    ? fullTitle.substring(0, 57) + '...' 
    : fullTitle;
  
  const metaDescription = description || 'Explore insightful articles, book reviews, podcasts, and videos on technology, ideas, and personal growth.';
  const metaKeywords = tags.length > 0 ? [...tags, ...keywords.split(', ')].join(', ') : keywords;
  
  
  const structuredData = article ? {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: optimizedTitle, 
    description: metaDescription,
    image: {
      '@type': 'ImageObject',
      url: image,
      width: 1200,
      height: 630,
      caption: optimizedTitle
    },
    author: {
      '@type': 'Person',
      name: author,
      url: 'https://zhoueverwin.com/about',
      sameAs: [
        'https://twitter.com/zhoueverwin',
        'https://linkedin.com/in/zhoueverwin'
      ]
    },
    publisher: {
      '@type': 'Organization',
      name: siteName,
      url: 'https://zhoueverwin.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://zhoueverwin.com/logo.png',
        width: 200,
        height: 200
      },
      sameAs: [
        'https://twitter.com/zhoueverwin',
        'https://linkedin.com/company/zhoueverwin'
      ]
    },
    datePublished: publishedTime,
    dateModified: modifiedTime || publishedTime,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url
    },
    url: url,
    keywords: metaKeywords,
    articleSection: section,
    wordCount: title.split(' ').length + metaDescription.split(' ').length,
    inLanguage: 'en-US',
    isPartOf: {
      '@type': 'WebSite',
      name: siteName,
      url: 'https://zhoueverwin.com'
    }
  } : {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: 'https://zhoueverwin.com',
    description: metaDescription,
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://zhoueverwin.com/search?q={search_term_string}',
      'query-input': 'required name=search_term_string'
    },
    publisher: {
      '@type': 'Organization',
      name: siteName,
      url: 'https://zhoueverwin.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://zhoueverwin.com/logo.png',
        width: 200,
        height: 200
      }
    },
    sameAs: [
      'https://twitter.com/zhoueverwin',
      'https://linkedin.com/company/zhoueverwin'
    ]
  };

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{optimizedTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      <meta name="author" content={author} />
      
      {/* Canonical URL */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      
      {/* Robots */}
      <meta name="robots" content={`${noindex ? 'noindex' : 'index'},${nofollow ? 'nofollow' : 'follow'}`} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={article ? "article" : type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={optimizedTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={twitterHandle} />
      <meta name="twitter:creator" content={twitterHandle} />
      <meta name="twitter:title" content={optimizedTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={image} />
      
      {/* Additional OG tags for articles */}
      {article && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {article && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}
      {article && section && (
        <meta property="article:section" content={section} />
      )}
      {article && tags.length > 0 && tags.map((tag, index) => (
        <meta key={index} property="article:tag" content={tag} />
      ))}
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
      
      {/* Additional meta tags */}
      <meta name="theme-color" content="#000000" />
      <meta name="msapplication-TileColor" content="#000000" />
      <meta name="apple-mobile-web-app-title" content={siteName} />
      <meta name="application-name" content={siteName} />
      
      {/* Language and locale */}
      <meta httpEquiv="content-language" content="en-US" />
      <meta name="language" content="English" />
      
      {/* Additional Open Graph tags */}
      <meta property="og:locale" content="en_US" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />
      
      {/* Twitter additional tags */}
      <meta name="twitter:image:alt" content={title} />
      
      {/* Article specific meta tags */}
      {article && (
        <>
          <meta property="article:author" content={author} />
          <meta property="article:publisher" content={siteName} />
          <meta name="article:section" content={section || 'General'} />
          <meta name="article:tag" content={metaKeywords} />
        </>
      )}
      
      {/* Breadcrumb structured data for better navigation */}
      {article && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://zhoueverwin.com'
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Blog',
                item: 'https://zhoueverwin.com/blog'
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: optimizedTitle,
                item: url
              }
            ]
          })}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;