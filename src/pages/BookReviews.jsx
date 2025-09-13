
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post } from "@/api/supabaseEntities";
import { motion } from "framer-motion";
import { Star, BookOpen, ArrowRight, Search } from "lucide-react";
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
        <div className="max-w-6xl mx-auto px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-96 animate-pulse"></div>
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
                <p className="font-body text-gray-600">
                  {searchTerm ? "Try a different search term." : "Check back soon for book reviews."}
                </p>
              </motion.div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredReviews.map((review, index) => (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group cursor-pointer"
                >
                  <Link to={review.slug ? `/${review.slug}` : `/Post?id=${review.id}`}>
                    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-500 transform group-hover:-translate-y-1">
                      {review.cover_image && (
                        <div className="aspect-[3/4] bg-gray-200 overflow-hidden">
                          <img
                            src={review.cover_image}
                            alt={review.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-6">
                        <div className="mb-4">
                          {review.book_rating && renderStars(review.book_rating)}
                        </div>
                        
                        <h3 className="font-heading font-bold text-xl mb-2 group-hover:text-gray-700 transition-colors line-clamp-2">
                          {review.title}
                        </h3>
                        
                        {review.book_author && (
                          <p className="font-body text-gray-600 mb-3">
                            by {review.book_author}
                          </p>
                        )}
                        
                        {review.excerpt && (
                          <div className="ql-editor text-gray-600 mb-4" dangerouslySetInnerHTML={{ __html: review.excerpt }} />
                        )}
                        
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <time className="font-body">
                            {formatDate(review.created_date)}
                          </time>
                          {review.reading_time && (
                            <span className="font-body">
                              {review.reading_time} min read
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center text-black font-body font-semibold group-hover:translate-x-1 transition-transform">
                          Read Review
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
    </div>
    </>
  );
}
