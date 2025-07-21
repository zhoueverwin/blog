
import React, { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { Post as PostEntity } from "@/api/entities";
import { User } from "@/api/entities";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Star, BookOpen, Headphones, Play, Edit } from "lucide-react";

export default function Post() {
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const checkUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
      } catch (e) {
        setUser(null);
      }
    };
    checkUser();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const postId = params.get("id");

    if (postId) {
      loadPost(postId);
    } else {
      setError("Post not found.");
      setIsLoading(false);
    }
  }, [location.search]);

  useEffect(() => {
    if (post) {
      // Scroll to the top of the page when a new post is loaded
      window.scrollTo(0, 0);

      // Set the document title
      document.title = post.meta_title || post.title;

      // Helper function to create or update a meta tag
      const setMetaTag = (attributes, content) => {
        if (!content) return;
        const selector = Object.keys(attributes).map(key => `[${key}="${attributes[key]}"]`).join('');
        let element = document.querySelector(`meta${selector}`);
        if (!element) {
          element = document.createElement('meta');
          Object.keys(attributes).forEach(key => element.setAttribute(key, attributes[key]));
          document.head.appendChild(element);
        }
        element.setAttribute('content', content);
      };

      // Helper function to create or update a link tag
      const setLinkTag = (attributes, href) => {
        if (!href) return;
        const selector = Object.keys(attributes).map(key => `[${key}="${attributes[key]}"]`).join('');
        let element = document.querySelector(`link${selector}`);
        if (!element) {
          element = document.createElement('link');
          Object.keys(attributes).forEach(key => element.setAttribute(key, attributes[key]));
          document.head.appendChild(element);
        }
        element.setAttribute('href', href);
      };

      // Set standard SEO meta tags
      setMetaTag({ name: 'description' }, post.meta_description || post.excerpt);
      setMetaTag({ name: 'keywords' }, post.focus_keyword || (post.tags && post.tags.join(', ')));
      
      // Set Open Graph (for Facebook, etc.) and Twitter card meta tags
      setMetaTag({ property: 'og:title' }, post.meta_title || post.title);
      setMetaTag({ property: 'og:description' }, post.meta_description || post.excerpt);
      setMetaTag({ property: 'og:image' }, post.og_image || post.cover_image);
      setMetaTag({ property: 'og:url' }, window.location.href);
      setMetaTag({ property: 'og:type' }, 'article');
      setMetaTag({ name: 'twitter:card' }, 'summary_large_image');

      // Set canonical URL
      setLinkTag({ rel: 'canonical' }, post.canonical_url || window.location.href);
    }

    // Cleanup function to reset the title when navigating away
    return () => {
      document.title = 'Personal Blog'; // Or a default site title
      // Optionally, remove added meta/link tags to prevent accumulation
      // This is more complex as tags might be shared or default
      // For simplicity, we only reset the title here.
    };
  }, [post]);

  const loadPost = async (id) => {
    try {
      const fetchedPost = await PostEntity.get(id);
      console.log("Loaded post content:", fetchedPost.content); // Debug log
      console.log("Loaded post excerpt:", fetchedPost.excerpt); // Debug log
      setPost(fetchedPost);
    } catch (err) {
      setError("Could not load the post. It may have been removed or the link is incorrect.");
      console.error(err);
    }
    setIsLoading(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  const renderStars = (rating) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating
                ? "text-yellow-400 fill-current"
                : "text-gray-300"
            }`}
          />
        ))}
        <span className="ml-3 font-body text-lg text-gray-600">
          {rating}/5 rating
        </span>
      </div>
    );
  };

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
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-24">
        <h2 className="font-heading text-2xl font-bold mb-4">Error</h2>
        <p className="font-body text-gray-600">{error}</p>
        <Link to="/" className="mt-8 inline-block bg-black text-white px-6 py-3 font-body">
          Return Home
        </Link>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="bg-white">
      <article className="max-w-4xl mx-auto px-8 py-16">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="mb-12">
            <Link to={createPageUrl("Blog")} className="group flex items-center text-gray-500 hover:text-black transition-colors font-body mb-8">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to all articles
            </Link>
          </div>

          <header className="mb-12 text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              {getTypeIcon(post.type)}
              <span className="font-body text-sm uppercase tracking-widest text-gray-500">{post.type}</span>
            </div>
            <h1 className="font-heading font-bold text-4xl md:text-6xl mb-6">{post.title}</h1>
            <div className="flex items-center justify-center space-x-6 text-gray-500 font-body">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(post.created_date)}</span>
              </div>
              {post.reading_time && (
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>{post.reading_time} min read</span>
                </div>
              )}
            </div>
            {user && (
              <Link to={createPageUrl(`PostEditor?id=${post.id}`)} className="mt-6 inline-flex items-center text-sm font-body text-gray-600 hover:text-black">
                <Edit className="w-4 h-4 mr-2" />
                Edit this post
              </Link>
            )}
          </header>

          {post.cover_image && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-12"
            >
              <img src={post.cover_image} alt={post.title} className="w-full h-auto rounded-2xl object-cover" />
            </motion.div>
          )}

          {post.type === 'review' && post.book_rating && (
            <div className="flex justify-center mb-12">
              {renderStars(post.book_rating)}
            </div>
          )}

          {post.type === 'video' && post.youtube_id && (
            <div className="mb-12 aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${post.youtube_id}`}
                title={post.title}
                className="w-full h-full rounded-2xl"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {post.type === 'podcast' && post.podcast_embed && (
            <div className="mb-12 bg-gray-50 rounded-2xl p-2 sm:p-4 overflow-hidden">
              <div 
                className="w-full overflow-hidden"
                style={{
                  maxWidth: '100%',
                  height: 'auto'
                }}
              >
                <div
                  className="w-full [&>iframe]:w-full [&>iframe]:max-w-full [&>iframe]:h-auto [&>iframe]:min-h-[200px] sm:[&>iframe]:min-h-[300px] lg:[&>iframe]:min-h-[352px] [&>iframe]:rounded-xl"
                  dangerouslySetInnerHTML={{ __html: post.podcast_embed }}
                />
              </div>
            </div>
          )}

          <div className="mb-12">
            <div 
              className="ql-editor" 
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          {post.tags && post.tags.length > 0 && (
            <div className="mt-16 pt-8 border-t border-gray-100">
              <h3 className="font-heading font-semibold text-lg mb-4">Tags</h3>
              <div className="flex flex-wrap gap-3">
                {post.tags.map(tag => (
                  <span key={tag} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full font-body text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </article>
    </div>
  );
}
