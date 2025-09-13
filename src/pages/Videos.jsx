
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/supabaseEntities";
import { motion } from "framer-motion";
import { Play, ArrowRight, Search, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import SEOHead from "@/components/seo/SEOHead";

export default function Videos() {
  const [videos, setVideos] = useState([]);
  const [filteredVideos, setFilteredVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadVideos();
  }, []);

  useEffect(() => {
    filterVideos();
  }, [videos, searchTerm]);

  const loadVideos = async () => {
    try {
      const allVideos = await Post.findMany({ 
        status: "published", 
        type: "video" 
      });
      setVideos(allVideos);
    } catch (error) {
      console.error("Error loading videos:", error);
    }
    setIsLoading(false);
  };

  const filterVideos = () => {
    if (!searchTerm) {
      setFilteredVideos(videos);
      return;
    }

    const filtered = videos.filter(video =>
      video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      video.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredVideos(filtered);
  };

  const getYouTubeEmbed = (youtubeId) => {
    return `https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1&showinfo=0`;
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
        title="Video Content - Educational Videos & Insights | Personal Blog"
        description="Discover curated videos, tutorials, and visual content on technology, personal growth, and insights. Watch educational videos and thought-provoking content."
        keywords="videos, educational content, tutorials, technology videos, personal growth videos, insights, visual learning, YouTube videos"
        url="https://zhoueverwin.com/videos"
        type="website"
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
              <Play className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-heading font-bold text-5xl lg:text-6xl mb-6">
              Video Content
            </h1>
            <p className="font-body text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Curated videos, talks, and visual content that offer unique insights, 
              tutorials, and perspectives worth watching.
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
              placeholder="Search videos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 font-body"
            />
          </div>
        </div>
      </section>

      {/* Videos Grid */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-96 animate-pulse"></div>
              ))}
            </div>
          ) : filteredVideos.length === 0 ? (
            <div className="text-center py-16">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-md mx-auto"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Play className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="font-heading font-bold text-2xl mb-4">No videos found</h3>
                <p className="font-body text-gray-600">
                  {searchTerm ? "Try a different search term." : "Check back soon for video content."}
                </p>
              </motion.div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredVideos.map((video, index) => (
                <motion.article
                  key={video.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-500">
                    {/* Video Embed */}
                    <div className="aspect-video bg-gray-200 overflow-hidden">
                      {video.youtube_id ? (
                        <iframe
                          src={getYouTubeEmbed(video.youtube_id)}
                          title={video.title}
                          className="w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          loading="lazy"
                          referrerPolicy="strict-origin-when-cross-origin"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-center">
                            <Play className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-500 font-body text-sm">No YouTube ID</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                          <Play className="w-4 h-4 mr-2" />
                          Video
                        </span>
                        <time className="text-sm text-gray-500 font-body">
                          {formatDate(video.created_date)}
                        </time>
                      </div>
                      
                      <h3 className="font-heading font-bold text-xl mb-3 group-hover:text-gray-700 transition-colors line-clamp-2">
                        {video.title}
                      </h3>
                      
                      {video.excerpt && (
                        <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed mb-6" dangerouslySetInnerHTML={{ __html: video.excerpt }} />
                      )}
                      
                      <div className="flex items-center justify-between">
                        <Link to={video.slug ? `/${video.slug}` : `/Post?id=${video.id}`}>
                          <div className="flex items-center text-black font-body font-semibold hover:translate-x-1 transition-transform">
                            Read Notes
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </div>
                        </Link>
                        
                        {video.youtube_id && (
                          <a
                            href={`https://www.youtube.com/watch?v=${video.youtube_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center text-gray-500 hover:text-black transition-colors font-body text-sm"
                          >
                            <ExternalLink className="w-4 h-4 mr-1" />
                            YouTube
                          </a>
                        )}
                      </div>
                      
                      {video.tags && video.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {video.tags.slice(0, 3).map(tag => (
                            <span
                              key={tag}
                              className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full font-body"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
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
