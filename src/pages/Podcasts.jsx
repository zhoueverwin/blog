
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/entities";
import { motion } from "framer-motion";
import { Headphones, ArrowRight, Search, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Podcasts() {
  const [podcasts, setPodcasts] = useState([]);
  const [filteredPodcasts, setFilteredPodcasts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadPodcasts();
  }, []);

  useEffect(() => {
    filterPodcasts();
  }, [podcasts, searchTerm]);

  const loadPodcasts = async () => {
    try {
      const allPodcasts = await Post.filter({
        status: "published",
        type: "podcast"
      }, "-created_date");
      setPodcasts(allPodcasts);
    } catch (error) {
      console.error("Error loading podcasts:", error);
    }
    setIsLoading(false);
  };

  const filterPodcasts = () => {
    if (!searchTerm) {
      setFilteredPodcasts(podcasts);
      return;
    }

    const filtered = podcasts.filter(podcast =>
      podcast.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      podcast.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPodcasts(filtered);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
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
            <h1 className="font-heading font-bold text-5xl lg:text-6xl mb-6">
              Podcast Recommendations
            </h1>
            <p className="font-body text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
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

      {/* Podcasts List */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-8">
          {isLoading ? (
            <div className="space-y-8">
              {Array(5).fill(0).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-48 animate-pulse"></div>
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
                <p className="font-body text-gray-600">
                  {searchTerm ? "Try a different search term." : "Check back soon for podcast recommendations."}
                </p>
              </motion.div>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredPodcasts.map((podcast, index) => (
                <motion.article
                  key={podcast.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group"
                >
                  <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-500">
                    <div className="flex flex-col lg:flex-row">
                      {podcast.cover_image && (
                        <div className="w-full lg:w-64 h-48 lg:h-auto bg-gray-200 overflow-hidden flex-shrink-0">
                          <img
                            src={podcast.cover_image}
                            alt={podcast.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}

                      <div className="flex-1 p-8">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                                <Headphones className="w-4 h-4 mr-2" />
                                Podcast
                              </span>
                              <time className="text-sm text-gray-500 font-body">
                                {formatDate(podcast.created_date)}
                              </time>
                            </div>

                            <h3 className="font-heading font-bold text-2xl mb-3 group-hover:text-gray-700 transition-colors">
                              {podcast.title}
                            </h3>

                            {podcast.excerpt && (
                              <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed mb-6" dangerouslySetInnerHTML={{ __html: podcast.excerpt }} />
                            )}
                          </div>
                        </div>

                        {/* Podcast Embed */}
                        {podcast.podcast_embed && (
                          <div className="mb-6">
                            <div
                              className="w-full"
                              dangerouslySetInnerHTML={{ __html: podcast.podcast_embed }}
                            />
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                          <Link to={createPageUrl(`Post?id=${podcast.id}`)}>
                            <div className="flex items-center text-black font-body font-semibold hover:translate-x-1 transition-transform">
                              Read Full Notes
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </div>
                          </Link>

                          {podcast.tags && podcast.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {podcast.tags.slice(0, 3).map(tag => (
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
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
