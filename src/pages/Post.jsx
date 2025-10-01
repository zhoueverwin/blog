import React, { useState, useEffect, useMemo } from "react";
import { useLocation, Link } from "react-router-dom";
import { Post as PostEntity } from "@/api/supabaseEntities";
import { createPageUrl } from "@/utils";
import { useAuthContext } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Star, BookOpen, Headphones, Play, Edit, Info } from "lucide-react";
import SEOHead from "@/components/seo/SEOHead";
import { cacheUtils } from "@/utils/cache";

export default function Post() {
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const { user } = useAuthContext();

  // Memoize post identifier extraction to avoid recalculation
  const postIdentifier = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const postId = params.get("id");
    const postSlug = params.get("slug");
    
    // Check if we have a slug in the path (clean URL)
    const pathSlug = location.pathname.split('/').pop();
    const isCleanUrl = !location.pathname.startsWith('/Post') && pathSlug && pathSlug !== '';

    if (isCleanUrl) {
      return { type: 'slug', value: pathSlug };
    } else if (postSlug) {
      return { type: 'slug', value: postSlug };
    } else if (postId) {
      return { type: 'id', value: postId };
    } else if (location.pathname === '/Post') {
      return { type: 'redirect' };
    } else {
      return { type: 'error' };
    }
  }, [location.search, location.pathname]);

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    if (postIdentifier.type === 'redirect') {
      window.location.href = '/Blog';
      return;
    }

    if (postIdentifier.type === 'error') {
      setError("No post identifier provided.");
      setIsLoading(false);
      return;
    }

    // Check cache first
    let cachedPost = null;
    if (postIdentifier.type === 'id') {
      cachedPost = cacheUtils.getCachedPostById(postIdentifier.value);
    } else if (postIdentifier.type === 'slug') {
      cachedPost = cacheUtils.getCachedPostBySlug(postIdentifier.value);
    }

    if (cachedPost) {
      setPost(cachedPost);
      setIsLoading(false);
      return;
    }

    // Load from database if not in cache
    if (postIdentifier.type === 'id') {
      loadPostById(postIdentifier.value);
    } else if (postIdentifier.type === 'slug') {
      loadPostBySlug(postIdentifier.value);
    }
  }, [postIdentifier]);

  useEffect(() => {
    if (post) {
      window.scrollTo(0, 0);
      document.title = post.meta_title || post.title;
    }
    return () => {
      document.title = 'Personal Blog';
    };
  }, [post]);

  const loadPostById = async (id) => {
    try {
      const fetchedPost = await PostEntity.findUnique(id);
      if (fetchedPost) {
        // Cache the post for future requests
        cacheUtils.cachePost(fetchedPost);
        setPost(fetchedPost);
      } else {
        setError("Post not found.");
      }
    } catch (err) {
      console.error("Error loading post by ID:", err);
      setError("Could not load the post.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadPostBySlug = async (slug) => {
    try {
      const posts = await PostEntity.findMany({ slug: slug, status: "published" });
      if (posts.length > 0) {
        const fetchedPost = posts[0];
        // Cache the post for future requests
        cacheUtils.cachePost(fetchedPost);
        setPost(fetchedPost);
      } else {
        setError("Post not found.");
      }
    } catch (err) {
      console.error("Error loading post by slug:", err);
      setError("Could not load the post.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const renderStars = (rating) => (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`w-5 h-5 ${star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"}`} />)}
      <span className="ml-3 font-body text-lg text-gray-600">{rating}/5 rating</span>
    </div>
  );

  const getTypeIcon = (type) => {
    const props = { className: "w-6 h-6 text-gray-500" };
    switch (type) {
      case "review": return <BookOpen {...props} />;
      case "podcast": return <Headphones {...props} />;
      case "video": return <Play {...props} />;
      default: return null;
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-8 py-16">
        <div className="animate-pulse">
          <div className="h-12 bg-gray-200 rounded w-3/4 mb-6"></div>
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-12"></div>
          <div className="w-full h-96 bg-gray-200 rounded-2xl mb-12"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-24">
        <h2 className="font-heading text-2xl font-bold mb-4">Error</h2>
        <p className="font-body text-gray-600">{error}</p>
        <Link to="/" className="mt-8 inline-block bg-black text-white px-6 py-3 font-body">Return Home</Link>
      </div>
    );
  }

  if (!post) return null;

  // Generate SEO data
  const getPostSEOData = () => {
    const baseUrl = 'https://zhoueverwin.com';
    const postUrl = `${baseUrl}/${post.slug}`;
    const postImage = post.cover_image || post.og_image || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=630&fit=crop';
    
    // Enhanced title cleaning for better SEO
    const cleanTitle = (title) => {
      if (!title) return 'Untitled Post';
      
      return title
        .replace(/#+/g, '') // Remove all hashtags
        .replace(/@\w+/g, '') // Remove @mentions
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/[^\w\s\-.,!?]/g, '') // Remove special characters except basic punctuation
        .trim(); // Remove leading/trailing spaces
    };
    
    const cleanedTitle = cleanTitle(post.title);
    
    // Generate focus keyword from title and tags
    const focusKeyword = post.focus_keyword || cleanedTitle.toLowerCase().split(' ').slice(0, 3).join(' ');
    
    // Create optimized title (60 chars max) with proper fallbacks
    const seoTitle = post.meta_title || cleanedTitle || 'Untitled Post';
    
    // Ensure title is not too long for SEO (60 characters max)
    const optimizedTitle = seoTitle.length > 60 
      ? seoTitle.substring(0, 57) + '...' 
      : seoTitle;
    
    // Create optimized description (160 chars max) with proper fallbacks
    const seoDescription = post.meta_description || post.excerpt || 
      `${cleanedTitle} - ${post.type === 'review' ? 'Book review' : post.type === 'video' ? 'Video' : post.type === 'podcast' ? 'Podcast' : 'Article'} by Zhou Everwin. ${post.excerpt ? post.excerpt.substring(0, 100) + '...' : 'Read more insights and analysis.'}`;
    
    // Ensure description is not too long for SEO (160 characters max)
    const optimizedDescription = seoDescription.length > 160 
      ? seoDescription.substring(0, 157) + '...' 
      : seoDescription;
    
    // Generate keywords from tags and content
    const seoKeywords = [
      focusKeyword,
      ...(post.tags || []),
      post.type || 'article',
      'zhou everwin',
      'personal blog',
      'insights',
      'analysis'
    ].filter(Boolean).join(', ');

    return {
      title: optimizedTitle,
      description: optimizedDescription,
      keywords: seoKeywords,
      url: postUrl,
      image: postImage,
      canonicalUrl: postUrl,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      tags: post.tags || [],
      section: post.type || 'article',
      article: true,
      type: 'article',
      author: 'Zhou Everwin'
    };
  };

  const seoData = getPostSEOData();

  return (
    <>
      <SEOHead {...seoData} />
      <div className="bg-white">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="mb-12">
            <Link to={createPageUrl("Blog")} className="group flex items-center text-gray-500 hover:text-black transition-colors font-body mb-8">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to all articles
            </Link>
          </div>
          <header className="mb-8 sm:mb-12 text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              {getTypeIcon(post.type)}
              <span className="font-body text-sm uppercase tracking-widest text-gray-500">{post.type}</span>
            </div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-6 leading-tight px-4">{post.title}</h1>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-6 text-gray-500 font-body text-sm sm:text-base">
              <div className="flex items-center space-x-2"><Calendar className="w-4 h-4" /><span>{formatDate(post.created_at)}</span></div>
              {post.reading_time && <div className="flex items-center space-x-2"><Clock className="w-4 h-4" /><span>{post.reading_time} min read</span></div>}
            </div>
            {user && <Link to={createPageUrl(`PostEditor?id=${post.id}`)} className="mt-6 inline-flex items-center text-sm font-body text-gray-600 hover:text-black"><Edit className="w-4 h-4 mr-2" />Edit this post</Link>}
          </header>

          {post.excerpt && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="my-8 sm:my-12"
            >
              <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200/50 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-gray-300 to-gray-400 rounded-l-xl opacity-80"></div>
                <Info className="absolute top-4 right-4 sm:top-5 sm:right-5 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                <div 
                  className="p-4 sm:p-6 lg:p-8 pl-8 sm:pl-10 lg:pl-12 font-lora text-base sm:text-lg text-gray-800 leading-relaxed tracking-wide text-justify hyphens-auto ql-editor"
                  dangerouslySetInnerHTML={{ __html: post.excerpt }}
                />
              </div>
            </motion.div>
          )}

          {post.cover_image && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8 sm:mb-12">
              <img src={post.cover_image} alt={post.title} className="w-full h-auto rounded-xl sm:rounded-2xl object-cover shadow-sm" />
            </motion.div>
          )}
          
          {post.type === 'review' && post.book_rating && (
            <div className="flex justify-center mb-8 sm:mb-12">
              {renderStars(post.book_rating)}
            </div>
          )}
          
          {post.type === 'video' && (
            <div className="mb-8 sm:mb-12">
              {post.youtube_id ? (
                <div className="aspect-video">
                  <iframe 
                    src={`https://www.youtube.com/embed/${post.youtube_id}?rel=0&modestbranding=1&showinfo=0`} 
                    title={post.title} 
                    className="w-full h-full rounded-xl sm:rounded-2xl" 
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : (
                <div className="aspect-video bg-gray-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                  <div className="text-center p-4">
                    <Play className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 font-body text-sm sm:text-base">No YouTube ID provided for this video post</p>
                    <p className="text-xs sm:text-sm text-gray-400 mt-2">Post type: {post.type}</p>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {post.type === 'podcast' && post.podcast_embed && (
            <div className="mb-8 sm:mb-12 bg-gray-50 rounded-xl sm:rounded-2xl p-2 sm:p-4 overflow-hidden">
              <div className="w-full overflow-hidden" style={{ maxWidth: '100%', height: 'auto' }}>
                <div className="w-full [&>iframe]:w-full [&>iframe]:max-w-full [&>iframe]:h-auto [&>iframe]:min-h-[200px] sm:[&>iframe]:min-h-[300px] lg:[&>iframe]:min-h-[352px] [&>iframe]:rounded-lg sm:[&>iframe]:rounded-xl" dangerouslySetInnerHTML={{ __html: post.podcast_embed }} />
              </div>
            </div>
          )}
          
          <div className="mb-8 sm:mb-12">
            <div className="ql-editor prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: post.content }} />
          </div>
          
          {post.tags && post.tags.length > 0 && (
            <div className="mt-12 sm:mt-16 pt-6 sm:pt-8 border-t border-gray-100">
              <h3 className="font-heading font-semibold text-base sm:text-lg mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {post.tags.map(tag => (
                  <span key={tag} className="bg-gray-100 text-gray-700 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full font-body text-xs sm:text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </article>
    </div>
    </>
  );
}