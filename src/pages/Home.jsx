
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/supabaseEntities";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Headphones, Play, Clock } from "lucide-react";
import SEOHead from "@/components/seo/SEOHead";

export default function Home() {
  const [featuredPosts, setFeaturedPosts] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      // Fetch featured posts specifically
      const featured = await Post.findMany({ status: "published", is_featured: true });
      setFeaturedPosts(featured.slice(0, 3)); // Limit to 3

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
      <section className="relative bg-black text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black"></div>
        <div className="relative max-w-7xl mx-auto px-8 py-16 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="font-heading font-bold text-4xl lg:text-5xl leading-tight mb-4">
              Thoughts,{" "}
              <span className="text-gray-400">Stories</span>
              {" "}& Ideas
            </h1>
            <p className="font-body text-lg text-gray-300 leading-relaxed mb-8 max-w-2xl">
              Welcome to my personal space where I share insights on technology, 
              book reviews, podcast recommendations, and more.
            </p>
            <div className="flex flex-col sm:flex-row gap-6">
              <Link to={createPageUrl("Blog")}>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white text-black px-8 py-4 font-body font-semibold tracking-wide hover:bg-gray-100 transition-all duration-300 flex items-center group"
                >
                  Explore Articles
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </Link>
              <Link to={createPageUrl("About")}>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="border border-white text-white px-8 py-4 font-body font-semibold tracking-wide hover:bg-white hover:text-black transition-all duration-300"
                >
                  About Me
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Content */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="font-heading font-bold text-4xl lg:text-5xl mb-6">
              Featured Content
            </h2>
            <p className="font-body text-xl text-gray-600 max-w-3xl mx-auto">
              A curated selection of my latest thoughts and discoveries
            </p>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-96 animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {featuredPosts.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group cursor-pointer"
                >
                  <Link to={post.slug ? `/${post.slug}` : `/Post?id=${post.id}`}>
                    <div className="bg-gray-50 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform group-hover:-translate-y-2">
                      {post.cover_image && (
                        <div className="aspect-video bg-gray-200 overflow-hidden">
                          <img
                            src={post.cover_image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-8">
                        <div className="flex items-center space-x-3 mb-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(post.type)}`}>
                            {getTypeIcon(post.type)}
                            <span className="ml-2 capitalize">{post.type}</span>
                          </span>
                          {post.reading_time && (
                            <span className="text-sm text-gray-500 font-body">
                              {post.reading_time} min read
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading font-bold text-2xl mb-4 group-hover:text-gray-700 transition-colors">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed mb-6" dangerouslySetInnerHTML={{ __html: post.excerpt }} />
                        )}
                        <div className="flex items-center text-black font-body font-semibold group-hover:translate-x-2 transition-transform">
                          Read More
                          <ArrowRight className="w-4 h-4 ml-2" />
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

      {/* Recent Updates */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-between items-center mb-16"
          >
            <div>
              <h2 className="font-heading font-bold text-4xl mb-4">
                Recent Updates
              </h2>
              <p className="font-body text-xl text-gray-600">
                Stay up to date with my latest posts
              </p>
            </div>
            <Link to={createPageUrl("Blog")}>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                className="bg-black text-white px-6 py-3 font-body font-semibold tracking-wide hover:bg-gray-900 transition-colors flex items-center"
              >
                View All
                <ArrowRight className="w-4 h-4 ml-2" />
              </motion.button>
            </Link>
          </motion.div>

          {!isLoading && (
            <div className="space-y-8">
              {recentPosts.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <Link to={post.slug ? `/${post.slug}` : `/Post?id=${post.id}`}>
                    <div className="bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100">
                      <div className="flex flex-col lg:flex-row lg:items-center lg:space-x-8">
                        {post.cover_image && (
                          <div className="w-full aspect-[3/2] lg:w-48 lg:aspect-auto lg:h-32 bg-gray-200 rounded-xl overflow-hidden mb-6 lg:mb-0 flex-shrink-0">
                            <img
                              src={post.cover_image}
                              alt={post.title}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(post.type)}`}>
                              {getTypeIcon(post.type)}
                              <span className="ml-2 capitalize">{post.type}</span>
                            </span>
                            {post.reading_time && (
                              <span className="text-sm text-gray-500 font-body">
                                {post.reading_time} min read
                              </span>
                            )}
                          </div>
                          <h3 className="font-heading font-bold text-2xl mb-3 group-hover:text-gray-700 transition-colors">
                            {post.title}
                          </h3>
                          {post.excerpt && (
                            <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: post.excerpt }} />
                          )}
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
    </div>
    </>
  );
}
