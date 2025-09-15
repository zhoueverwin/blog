
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/supabaseEntities";
import { motion } from "framer-motion";
import { Star, BookOpen, ArrowRight, Search, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import SEOHead from "@/components/seo/SEOHead";

export default function BookReviews() {
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [reviews, searchTerm]);

  const loadReviews = async () => {
    try {
      const allReviews = await Post.findMany({ 
        status: "published", 
        type: "review" 
      });
      setReviews(allReviews);
    } catch (error) {
      console.error("Error loading reviews:", error);
    }
    setIsLoading(false);
  };

  const filterReviews = () => {
    if (!searchTerm) {
      setFilteredReviews(reviews);
      return;
    }

    const filtered = reviews.filter(review =>
      review.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.book_author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredReviews(filtered);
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
        <span className="ml-2 font-body text-sm text-gray-600">
          {rating}/5
        </span>
      </div>
    );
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
        title="Book Reviews - Thoughtful Analysis & Recommendations | Personal Blog"
        description="In-depth book reviews that challenge thinking, provide valuable insights, and help you discover your next great read. Honest analysis of books that matter."
        keywords="book reviews, book recommendations, reading list, book analysis, literature reviews, thoughtful reading, book insights, reading guide"
        url="https://zhoueverwin.com/book-reviews"
        type="website"
        image="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&h=630&fit=crop"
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
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-heading font-bold text-5xl lg:text-6xl mb-6">
              Book Reviews
            </h1>
            <p className="font-body text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Thoughtful reviews of books that have shaped my thinking, challenged my assumptions, 
              and expanded my understanding of the world.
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
              placeholder="Search books or authors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 font-body"
            />
          </div>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-xl h-80 animate-pulse"></div>
              ))}
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="text-center py-16">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-md mx-auto"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="font-heading font-bold text-2xl mb-4">No reviews found</h3>
                <p className="font-body text-gray-600 mb-6">
                  {searchTerm ? "Try a different search term." : "Check back soon for book reviews."}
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
              {filteredReviews.map((review, index) => (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: index * 0.05 }}
                  className="group cursor-pointer h-full"
                >
                  <Link to={review.slug ? `/${review.slug}` : `/Post?id=${review.id}`} className="h-full">
                    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 h-full flex flex-col">
                      {review.cover_image && (
                        <div className="aspect-[4/3] bg-gray-100 overflow-hidden flex-shrink-0">
                          <img
                            src={review.cover_image}
                            alt={review.title}
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                            <BookOpen className="w-4 h-4" />
                            <span className="ml-1.5 capitalize">Review</span>
                          </span>
                          <time className="text-xs text-gray-500 font-body">
                            {formatDate(review.created_date)}
                          </time>
                        </div>
                        
                        <h3 className="font-heading font-bold text-lg mb-3 group-hover:text-gray-700 transition-colors line-clamp-2 leading-tight">
                          {review.title}
                        </h3>
                        
                        {review.book_author && (
                          <p className="text-sm text-gray-600 mb-3 font-body">
                            by {review.book_author}
                          </p>
                        )}
                        
                        <div className="mb-4">
                          {review.book_rating && renderStars(review.book_rating)}
                        </div>
                        
                        {review.excerpt && (
                          <div 
                            className="text-sm text-gray-600 leading-relaxed mb-4 flex-1 line-clamp-3 prose prose-sm max-w-none" 
                            dangerouslySetInnerHTML={{ 
                              __html: review.excerpt.replace(/<[^>]*>/g, '').substring(0, 120) + (review.excerpt.length > 120 ? '...' : '') 
                            }} 
                          />
                        )}
                        
                        <div className="mt-auto space-y-3">
                          {review.tags && review.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {review.tags.slice(0, 2).map(tag => (
                                <span
                                  key={tag}
                                  className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full font-body"
                                >
                                  {tag}
                                </span>
                              ))}
                              {review.tags.length > 2 && (
                                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full font-body">
                                  +{review.tags.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            {review.reading_time && (
                              <div className="flex items-center text-xs text-gray-500 font-body">
                                <Clock className="w-3 h-3 mr-1" />
                                {review.reading_time} min
                              </div>
                            )}
                            
                            <div className="flex items-center text-black font-body font-medium text-sm group-hover:translate-x-0.5 transition-transform">
                              Read Review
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
