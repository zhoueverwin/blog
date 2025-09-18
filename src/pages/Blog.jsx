
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/supabaseEntities";
import { motion } from "framer-motion";
import { Search, Filter, Calendar, Clock, ArrowRight, BookOpen, Headphones, Play } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import SEOHead from "@/components/seo/SEOHead";
import { cacheUtils } from "@/utils/cache";
import { usePrefetch } from "@/hooks/usePrefetch";

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const { prefetchPost, cancelPrefetch } = usePrefetch();

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    filterPosts();
  }, [posts, searchTerm, selectedType, selectedTag]);

  const loadPosts = async () => {
    try {
      // Check cache first
      const cachedPosts = cacheUtils.getCachedPostsList();
      if (cachedPosts) {
        setPosts(cachedPosts);
        setIsLoading(false);
        return;
      }

      // Load from database if not in cache
      const allPosts = await Post.findMany({ status: "published" });
      
      // Cache individual posts and the list
      allPosts.forEach(post => cacheUtils.cachePost(post));
      cacheUtils.cachePostsList(allPosts);
      
      setPosts(allPosts);
    } catch (error) {
      console.error("Error loading posts:", error);
    }
    setIsLoading(false);
  };

  const filterPosts = () => {
    let filtered = posts;

    if (searchTerm) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType !== "all") {
      filtered = filtered.filter(post => post.type === selectedType);
    }

    if (selectedTag !== "all") {
      filtered = filtered.filter(post => 
        post.tags && post.tags.includes(selectedTag)
      );
    }

    setFilteredPosts(filtered);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "review": return <BookOpen className="w-4 h-4" />;
      case "podcast": return <Headphones className="w-4 h-4" />;
      case "video": return <Play className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getAllTags = () => {
    const tagSet = new Set();
    posts.forEach(post => {
      if (post.tags) {
        post.tags.forEach(tag => tagSet.add(tag));
      }
    });
    return Array.from(tagSet);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <>
      <SEOHead 
        title="Blog - Articles, Reviews & Insights | Personal Blog"
        description="Explore our collection of insightful articles, book reviews, podcasts, and videos on technology, personal growth, and ideas. Discover fresh perspectives and valuable content."
        keywords="blog, articles, technology, book reviews, podcasts, videos, personal growth, insights, writing, analysis, reviews"
        url="https://zhoueverwin.com/blog"
        type="website"
      />
      <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-4 sm:mb-6">
              All Articles
            </h1>
            <p className="font-body text-lg sm:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto px-4">
              Thoughts, insights, and discoveries across technology, books, and ideas worth exploring.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 sm:py-8 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search articles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 font-body"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="font-body text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
                >
                  <option value="all">All Types</option>
                  <option value="blog">Blog Posts</option>
                  <option value="review">Reviews</option>
                  <option value="podcast">Podcasts</option>
                  <option value="video">Videos</option>
                </select>
              </div>

              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="font-body text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white"
              >
                <option value="all">All Tags</option>
                {getAllTags().map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-xl h-80 animate-pulse"></div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-16">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-md mx-auto"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="font-heading font-bold text-2xl mb-4">No articles found</h3>
                <p className="font-body text-gray-600 mb-6">
                  Try adjusting your search terms or filters to find what you're looking for.
                </p>
                <Button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedType("all");
                    setSelectedTag("all");
                  }}
                  variant="outline"
                  className="font-body"
                >
                  Clear Filters
                </Button>
              </motion.div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filteredPosts.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: index * 0.05 }}
                  className="group cursor-pointer h-full"
                >
                  <Link 
                    to={post.slug ? `/${post.slug}` : `/Post?id=${post.id}`} 
                    className="h-full"
                    onMouseEnter={() => prefetchPost(post.id, post.slug)}
                    onMouseLeave={cancelPrefetch}
                  >
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 h-full flex flex-col">
                      {post.cover_image && (
                        <div className="aspect-[4/3] bg-gray-100 overflow-hidden flex-shrink-0">
                          <img
                            src={post.cover_image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                            {getTypeIcon(post.type)}
                            <span className="ml-1.5 capitalize">{post.type}</span>
                          </span>
                          <time className="text-xs text-gray-500 font-body">
                            {formatDate(post.created_at)}
                          </time>
                        </div>
                        
                        <h3 className="font-heading font-bold text-lg mb-3 group-hover:text-gray-700 transition-colors line-clamp-2 leading-tight">
                          {post.title}
                        </h3>
                        
                        {post.excerpt && (
                          <div 
                            className="text-sm text-gray-600 leading-relaxed mb-4 flex-1 line-clamp-3 prose prose-sm max-w-none" 
                            dangerouslySetInnerHTML={{ 
                              __html: post.excerpt.replace(/<[^>]*>/g, '').substring(0, 120) + (post.excerpt.length > 120 ? '...' : '') 
                            }} 
                          />
                        )}
                        
                        <div className="mt-auto space-y-3">
                          {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {post.tags.slice(0, 2).map(tag => (
                                <span
                                  key={tag}
                                  className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full font-body"
                                >
                                  {tag}
                                </span>
                              ))}
                              {post.tags.length > 2 && (
                                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full font-body">
                                  +{post.tags.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            {post.reading_time && (
                              <div className="flex items-center text-xs text-gray-500 font-body">
                                <Clock className="w-3 h-3 mr-1" />
                                {post.reading_time} min
                              </div>
                            )}
                            
                            <div className="flex items-center text-black font-body font-medium text-sm group-hover:translate-x-0.5 transition-transform">
                              Read More
                              <ArrowRight className="w-3 h-3 ml-1" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* Additional CSS for line clamping */}
      <style>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .group-hover\:scale-102 {
          transition: transform 0.3s ease;
        }
        
        .group-hover\:scale-102:hover {
          transform: scale(1.02);
        }
        
        @media (max-width: 640px) {
          .grid-cols-1 {
            grid-template-columns: repeat(1, minmax(0, 1fr));
          }
        }
        
        @media (min-width: 640px) and (max-width: 1024px) {
          .sm\:grid-cols-2 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        
        @media (min-width: 1024px) and (max-width: 1280px) {
          .lg\:grid-cols-3 {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        
        @media (min-width: 1280px) {
          .xl\:grid-cols-4 {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
      `}</style>
    </div>
    </>
  );
}
