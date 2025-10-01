
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/supabaseEntities";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BookOpen, Headphones, Play, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import SEOHead from "@/components/seo/SEOHead";

export default function Home() {
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      // Fetch featured posts specifically
      const featured = await Post.findMany({ status: "published", is_featured: true });
      setFeaturedPosts(featured.slice(0, 6)); // Limit to 6 for carousel

      // Fetch the most recently updated posts
      const recentUnfiltered = await Post.findMany({ status: "published" });
      
      // Exclude any featured posts from the recent list to avoid duplicates
      const featuredIds = featured.map(p => p.id);
      const recent = recentUnfiltered.filter(p => !featuredIds.includes(p.id)).slice(0, 3);
      setRecentPosts(recent);

    } catch (error) {
      console.error("Error loading posts:", error);
    }
    setIsLoading(false);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "review": return <BookOpen className="w-5 h-5" />;
      case "podcast": return <Headphones className="w-5 h-5" />;
      case "video": return <Play className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "review": return "bg-gray-100 text-gray-700";
      case "podcast": return "bg-gray-100 text-gray-700";
      case "video": return "bg-gray-100 text-gray-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const handlePrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? featuredPosts.length - 1 : prevIndex - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === featuredPosts.length - 1 ? 0 : prevIndex + 1
    );
  };

  // Get the posts to display based on current index and screen size
  const getVisiblePosts = () => {
    const posts = [];
    const isMobile = window.innerWidth < 1024; // lg breakpoint
    const cardCount = isMobile ? 1 : 3;
    
    for (let i = 0; i < cardCount; i++) {
      const index = (currentIndex + i) % featuredPosts.length;
      posts.push(featuredPosts[index]);
    }
    return posts;
  };

  return (
    <>
      <SEOHead 
        title="Personal Blog - Thoughtful Writing & Insights"
        description="Explore insightful articles, book reviews, podcasts, and videos on technology, ideas, and personal growth. Discover fresh perspectives and valuable content."
        keywords="blog, technology, book reviews, podcasts, personal growth, insights, articles, writing"
        url="https://zhoueverwin.com"
      />
      <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gray-50">
        <div className="relative max-w-7xl mx-auto px-8 py-24 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl text-center mx-auto"
          >
            <h1 className="font-inter font-extrabold text-4xl lg:text-6xl tracking-tight mb-6">
              Thoughts, Stories & Ideas
            </h1>
            <p className="font-inter text-lg text-gray-600 leading-relaxed mb-10 max-w-2xl mx-auto">
              Welcome to my personal space where I share insights on technology, 
              book reviews, podcast recommendations, and more.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl("Blog")}>
                <Button size="lg" className="w-full sm:w-auto font-semibold">
                  Explore Articles
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl("About")}>
                <Button size="lg" variant="outline" className="w-full sm:w-auto font-semibold">
                  About Me
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Content Carousel */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-inter font-bold text-4xl lg:text-5xl mb-4">
              Featured Content
            </h2>
            <p className="font-inter text-lg text-gray-600 max-w-3xl mx-auto">
              A curated selection of my latest thoughts and discoveries.
            </p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center space-x-6">
              {/* Mobile: 1 card, Desktop: 3 cards */}
              <div className="w-80 h-[500px] bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col animate-pulse">
                <div className="aspect-[4/3] bg-gray-200"></div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                    <div className="h-4 w-16 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
                  <div className="mt-auto h-4 w-20 bg-gray-200 rounded"></div>
                </div>
              </div>
              {/* Hidden on mobile, visible on desktop */}
              <div className="hidden lg:block w-80 h-[500px] bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col animate-pulse">
                <div className="aspect-[4/3] bg-gray-200"></div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                    <div className="h-4 w-16 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
                  <div className="mt-auto h-4 w-20 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div className="hidden lg:block w-80 h-[500px] bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col animate-pulse">
                <div className="aspect-[4/3] bg-gray-200"></div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                    <div className="h-4 w-16 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
                  <div className="mt-auto h-4 w-20 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* Navigation Arrows */}
              <button
                onClick={handlePrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white border border-gray-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 group"
                aria-label="Previous post"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600 group-hover:text-black transition-colors" />
              </button>
              
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white border border-gray-200 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 group"
                aria-label="Next post"
              >
                <ChevronRight className="w-6 h-6 text-gray-600 group-hover:text-black transition-colors" />
              </button>

              {/* Carousel Container */}
              <div className="overflow-hidden px-4 lg:px-16">
                <div className="flex justify-center space-x-6">
                  <AnimatePresence mode="wait">
                    {getVisiblePosts().map((post, index) => (
                      <motion.article
                        key={`${currentIndex}-${index}`}
                        initial={{ opacity: 0, x: 50, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -50, scale: 0.95 }}
                        transition={{ 
                          duration: 0.6,
                          ease: "easeInOut",
                          delay: index * 0.1
                        }}
                        className={`group cursor-pointer w-80 h-[500px] ${
                          index > 0 ? 'hidden lg:block' : ''
                        }`}
                      >
                        <Link to={post?.slug ? `/${post.slug}` : `/Post?id=${post?.id}`} className="h-full">
                          <motion.div 
                            whileHover={{ y: -8 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                            className="bg-white border border-gray-200 rounded-lg overflow-hidden h-full flex flex-col group"
                          >
                            {post?.cover_image && (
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
                              <span className="text-sm font-medium text-primary mb-2 capitalize">{post?.type}</span>
                              <h3 className="font-lora font-semibold text-xl mb-3 text-gray-900 leading-snug">
                                {post?.title}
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
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* Dots Indicator */}
              <div className="flex justify-center mt-8 space-x-2">
                {featuredPosts.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentIndex
                        ? 'bg-black scale-125' 
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                    aria-label={`Go to post ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recent Updates */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-between items-center mb-12"
          >
            <div>
              <h2 className="font-inter font-bold text-4xl mb-2">
                Recent Updates
              </h2>
              <p className="font-inter text-lg text-gray-600">
                Stay up to date with my latest posts.
              </p>
            </div>
            <Link to={createPageUrl("Blog")}>
                <Button variant="outline" className="hidden sm:flex">
                    View All
                    <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
            </Link>
          </motion.div>

          {!isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recentPosts.map((post, index) => (
                <Link to={post.slug ? `/${post.slug}` : `/Post?id=${post.id}`} key={post.id} className="h-full">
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
    </div>
    </>
  );
}
