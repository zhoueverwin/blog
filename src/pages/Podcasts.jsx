
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/supabaseEntities";
import { motion } from "framer-motion";
import { Headphones, ArrowRight, Search, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import SEOHead from "@/components/seo/SEOHead";

// --- Helper Functions for Safety ---

const stripHtml = (html) => {
  if (!html || typeof html !== 'string') return '';
  return html.replace(/<[^>]*>?/gm, '');
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch {
    return "";
  }
};

// --- Improved Podcast Card Component ---

const PodcastCard = ({ podcast }) => {
  // Defensively check if podcast object is valid
  if (!podcast || !podcast.id) {
    return null; // Don't render anything if the data is malformed
  }

  // Loosened the check to show any non-empty embed code
  const hasEmbed = podcast.podcast_embed && 
                   typeof podcast.podcast_embed === 'string' && 
                   podcast.podcast_embed.trim() !== '';

  return (
    <motion.div 
      key={podcast.id} 
      className="group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-500">
        {/* Image Section - Fixed 16:9 Aspect Ratio */}
        {podcast.cover_image && (
          <div className="w-full aspect-video bg-gray-200 overflow-hidden">
            <img
              src={podcast.cover_image}
              alt={podcast.title || "Podcast cover"}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}

        {/* Content Section */}
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex items-center space-x-3 mb-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
              <Headphones className="w-4 h-4 mr-2" />
              Podcast
            </span>
            <time className="text-sm text-gray-500 font-body">
              {formatDate(podcast.created_date)}
            </time>
          </div>

          <h3 className="font-heading font-bold text-xl sm:text-2xl lg:text-3xl mb-4 group-hover:text-gray-700 transition-colors">
            {podcast.title || "Untitled Podcast"}
          </h3>

          {podcast.excerpt && (
            <div className="text-gray-600 leading-relaxed mb-6 text-base sm:text-lg">
              {stripHtml(podcast.excerpt)}
            </div>
          )}

          {/* Podcast Player Section - Mobile Responsive */}
          {hasEmbed && (
            <div className="mb-8 bg-gray-50 rounded-xl p-2 sm:p-4 overflow-hidden">
              <div 
                className="w-full overflow-hidden"
                style={{
                  maxWidth: '100%',
                  height: 'auto'
                }}
              >
                <div
                  className="w-full [&>iframe]:w-full [&>iframe]:max-w-full [&>iframe]:h-auto [&>iframe]:min-h-[200px] sm:[&>iframe]:min-h-[300px] [&>iframe]:rounded-lg"
                  dangerouslySetInnerHTML={{ __html: podcast.podcast_embed }}
                />
              </div>
            </div>
          )}

          {/* Tags Section */}
          {podcast.tags && Array.isArray(podcast.tags) && podcast.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {podcast.tags.map((tag, tagIndex) => (
                <span
                  key={tagIndex}
                  className="text-sm px-3 sm:px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-body hover:bg-gray-200 transition-colors"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Action Button */}
          <div className="pt-4 border-t border-gray-100">
            <Link to={podcast.slug ? `/${podcast.slug}` : `/Post?id=${podcast.id}`}>
              <div className="flex items-center justify-center w-full bg-black text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-body font-semibold hover:bg-gray-800 transition-all duration-300 group-hover:translate-y-1 text-sm sm:text-base">
                Read Full Show Notes
                <ArrowRight className="w-4 sm:w-5 h-4 sm:h-5 ml-2" />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};


// --- Main Page Component ---

export default function Podcasts() {
  const [podcasts, setPodcasts] = useState([]);
  const [filteredPodcasts, setFilteredPodcasts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPodcasts();
  }, []);

  useEffect(() => {
    let filtered = podcasts;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = podcasts.filter(p => 
        (p.title && p.title.toLowerCase().includes(searchLower)) ||
        (p.excerpt && stripHtml(p.excerpt).toLowerCase().includes(searchLower))
      );
    }
    setFilteredPodcasts(filtered);
  }, [podcasts, searchTerm]);

  const loadPodcasts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const podcastPosts = await Post.findMany({
        status: "published",
        type: "podcast"
      });
      setPodcasts(podcastPosts || []);
    } catch (err) {
      console.error("Error loading podcasts:", err);
      setError("Failed to load podcasts. Please try again later.");
      setPodcasts([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-center px-4">
        <div>
            <h1 className="text-2xl font-bold mb-4">An Error Occurred</h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <button 
                onClick={() => window.location.reload()} 
                className="bg-black text-white px-4 py-2 rounded"
            >
                Retry
            </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEOHead 
        title="Podcast Recommendations - Curated Conversations & Insights | Personal Blog"
        description="Discover handpicked podcast episodes that challenge thinking, provide valuable insights, and spark meaningful conversations. Curated recommendations for personal growth and learning."
        keywords="podcast recommendations, curated podcasts, meaningful conversations, personal growth podcasts, learning podcasts, insightful discussions, podcast episodes"
        url="https://zhoueverwin.com/podcasts"
        type="website"
        image="https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=1200&h=630&fit=crop"
      />
      <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="pt-24 pb-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="w-16 h-16 bg-black rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <Headphones className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-6">
              Podcast Recommendations
            </h1>
            <p className="font-body text-lg sm:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Curated episodes and conversations that have sparked new ideas,
              challenged perspectives, and provided valuable insights worth sharing.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search */}
      <section className="py-8 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-8">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search podcast episodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 font-body"
            />
          </div>
        </div>
      </section>

      {/* Podcasts Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-xl h-80 animate-pulse"></div>
              ))}
            </div>
          ) : filteredPodcasts.length === 0 ? (
            <div className="text-center py-16">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-md mx-auto"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Headphones className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="font-heading font-bold text-2xl mb-4">No podcasts found</h3>
                <p className="font-body text-gray-600 mb-6">
                  {searchTerm ? "Try a different search term." : "Check back soon for podcast recommendations."}
                </p>
                <button
                  onClick={() => setSearchTerm("")}
                  className="bg-black text-white px-4 py-2 rounded font-body"
                >
                  Clear Search
                </button>
              </motion.div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPodcasts.map((podcast, index) => (
                <motion.article
                  key={podcast.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: index * 0.05 }}
                  className="group cursor-pointer h-full"
                >
                  <Link to={podcast.slug ? `/${podcast.slug}` : `/Post?id=${podcast.id}`} className="h-full">
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 h-full flex flex-col">
                      {podcast.cover_image && (
                        <div className="aspect-[4/3] bg-gray-100 overflow-hidden flex-shrink-0">
                          <img
                            src={podcast.cover_image}
                            alt={podcast.title || "Podcast cover"}
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                            <Headphones className="w-4 h-4" />
                            <span className="ml-1.5 capitalize">Podcast</span>
                          </span>
                          <time className="text-xs text-gray-500 font-body">
                            {formatDate(podcast.created_date)}
                          </time>
                        </div>
                        
                        <h3 className="font-heading font-bold text-lg mb-3 group-hover:text-gray-700 transition-colors line-clamp-2 leading-tight">
                          {podcast.title || "Untitled Podcast"}
                        </h3>
                        
                        {podcast.excerpt && (
                          <div 
                            className="text-sm text-gray-600 leading-relaxed mb-4 flex-1 line-clamp-3 prose prose-sm max-w-none" 
                            dangerouslySetInnerHTML={{ 
                              __html: stripHtml(podcast.excerpt).substring(0, 120) + (stripHtml(podcast.excerpt).length > 120 ? '...' : '') 
                            }} 
                          />
                        )}
                        
                        <div className="mt-auto space-y-3">
                          {podcast.tags && Array.isArray(podcast.tags) && podcast.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {podcast.tags.slice(0, 2).map(tag => (
                                <span
                                  key={tag}
                                  className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full font-body"
                                >
                                  {tag}
                                </span>
                              ))}
                              {podcast.tags.length > 2 && (
                                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full font-body">
                                  +{podcast.tags.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            {podcast.reading_time && (
                              <div className="flex items-center text-xs text-gray-500 font-body">
                                <Clock className="w-3 h-3 mr-1" />
                                {podcast.reading_time} min
                              </div>
                            )}
                            
                            <div className="flex items-center text-black font-body font-medium text-sm group-hover:translate-x-0.5 transition-transform">
                              Listen & Notes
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
    </div>
    </>
  );
}
