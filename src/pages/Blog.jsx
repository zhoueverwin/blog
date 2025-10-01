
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
      <section className="pt-20 sm:pt-24 pb-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="font-inter font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight mb-4">
              All Articles
            </h1>
            <p className="font-inter text-lg sm:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Thoughts, insights, and discoveries across technology, books, and ideas worth exploring.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-center">
            {/* Search */}
            <div className="relative flex-1 w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search articles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 font-inter h-10"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="font-inter text-sm border-gray-300 rounded-md h-10 px-3 bg-white focus:ring-primary focus:border-primary"
              >
                <option value="all">All Types</option>
                <option value="blog">Blog Posts</option>
                <option value="review">Reviews</option>
                <option value="podcast">Podcasts</option>
                <option value="video">Videos</option>
              </select>

              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="font-inter text-sm border-gray-300 rounded-md h-10 px-3 bg-white focus:ring-primary focus:border-primary"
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
            <div className="text-center py-20">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md mx-auto"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="font-inter font-bold text-2xl mb-3">No Articles Found</h3>
                <p className="font-inter text-gray-600 mb-8">
                  Try adjusting your search or filter to find what you're looking for.
                </p>
                <Button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedType("all");
                    setSelectedTag("all");
                  }}
                  size="lg"
                >
                  Clear Filters
                </Button>
              </motion.div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredPosts.map((post, index) => (
                <Link 
                  to={post.slug ? `/${post.slug}` : `/Post?id=${post.id}`}
                  key={post.id}
                  className="h-full"
                  onMouseEnter={() => prefetchPost(post.id, post.slug)}
                  onMouseLeave={cancelPrefetch}
                >
                  <motion.div 
                    whileHover={{ y: -8 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden h-full flex flex-col group"
                  >
                    {post.cover_image && (
                      <div className="aspect-video bg-gray-100 overflow-hidden">
                        <img
                          src={post.cover_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-in-out"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="p-6 flex-1 flex flex-col">
                      <span className="text-sm font-medium text-primary mb-2 capitalize">{post.type}</span>
                      <h3 className="font-lora font-semibold text-xl mb-3 text-gray-900 leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-gray-600 text-sm flex-1 line-clamp-3">
                        {post.excerpt.replace(/<[^>]*>/g, '')}
                      </p>
                      <div className="mt-4 flex items-center text-sm font-semibold text-gray-900 group-hover:text-primary transition-colors">
                        Read More
                        <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </motion.div>
                </Link>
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
