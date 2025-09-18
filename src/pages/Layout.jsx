

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Menu, X as CloseIcon, Edit3, LogOut, User as UserIcon, X, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthContext } from "@/context/AuthContext";
import PerformanceOptimizer from "@/components/seo/PerformanceOptimizer";
import usePageTracking from "@/hooks/usePageTracking";

export default function Layout({ children, currentPageName }) {
  const { user, loading: isLoading, logout } = useAuthContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  
  // Track page views
  usePageTracking();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  const publicPages = [
    { name: "Home", path: "/" },
    { name: "About", path: "/About" },
    { name: "Blog", path: "/Blog" },
    { name: "Book Reviews", path: "/BookReviews" },
    { name: "Podcasts", path: "/Podcasts" },
    { name: "Videos", path: "/Videos" }
  ];

  const adminPages = [
    { name: "Dashboard", path: "/Dashboard" },
    { name: "PostEditor", path: "/PostEditor" },
    { name: "Messages", path: "/Messages" },
    { name: "ProfileEditor", path: "/ProfileEditor" }
  ];

  const isActivePage = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.includes(path.substring(1))) return true;
    return false;
  };

  // Removed CloudFront RUM - now using PostHog and custom analytics

  return (
    <div className="min-h-screen bg-white">
      <PerformanceOptimizer />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Open+Sans:wght@300;400;500;600&family=Inter:wght@400;700&family=Lora:wght@400;700&family=Noto+Sans+JP:wght@400;700&family=Roboto+Mono&display=swap');
        
        :root {
          --font-heading: 'Montserrat', sans-serif;
          --font-body: 'Open Sans', sans-serif;
        }
        
        .font-heading { font-family: var(--font-heading); }
        .font-body { font-family: var(--font-body); }
        
        /* New Font Classes */
        .font-inter { font-family: 'Inter', sans-serif; }
        .font-lora { font-family: 'Lora', serif; }
        .font-noto-sans-jp { font-family: 'Noto Sans JP', sans-serif; }
        .font-roboto-mono { font-family: 'Roboto Mono', monospace; }

        /* Rich text content styling */
        .ql-editor {
          font-family: var(--font-body);
          line-height: 1.8;
          color: #374151;
          max-width: none;
        }
        
        /* Enhanced prose styling for better readability */
        .prose {
          max-width: none;
          color: #374151;
        }
        
        .prose-lg {
          font-size: 1.125rem;
          line-height: 1.8;
        }
        
        .prose p {
          margin: 1.5rem 0;
          font-size: 1.125rem;
          line-height: 1.8;
        }
        
        .prose h1, .prose h2, .prose h3, .prose h4, .prose h5, .prose h6 {
          font-family: var(--font-heading);
          color: #111827;
          margin-top: 2rem;
          margin-bottom: 1rem;
        }
        
        .prose h1 {
          font-size: 2.5rem;
          font-weight: 700;
          line-height: 1.2;
        }
        
        .prose h2 {
          font-size: 2rem;
          font-weight: 600;
          line-height: 1.3;
        }
        
        .prose h3 {
          font-size: 1.5rem;
          font-weight: 600;
          line-height: 1.4;
        }
        
        .prose h4 {
          font-size: 1.25rem;
          font-weight: 600;
          line-height: 1.4;
        }
        
        .prose a {
          color: #2563eb !important;
          text-decoration: underline !important;
          font-weight: 500 !important;
        }
        
        .prose a:hover {
          color: #1d4ed8 !important;
        }
        
        .prose blockquote {
          border-left: 4px solid #e5e7eb;
          padding-left: 1.5rem;
          margin: 2rem 0;
          font-style: italic;
          color: #6b7280;
          font-size: 1.125rem;
        }
        
        .prose ul, .prose ol {
          margin: 1.5rem 0;
          padding-left: 0;
        }
        
        .prose ul li, .prose ol li {
          margin: 0.75rem 0;
          font-size: 1.125rem;
          line-height: 1.7;
        }
        
        .prose ul li {
          padding-left: 1.25rem;
          position: relative;
        }
        
        .prose ul li::before {
          content: "•";
          position: absolute;
          left: 0.25rem;
          color: #374151;
          font-weight: bold;
          font-size: 1.125rem;
        }
        
        /* Nested unordered lists */
        .prose ul ul {
          margin: 0.5rem 0;
        }
        
        .prose ul ul li {
          padding-left: 1.5rem;
        }
        
        .prose ul ul li::before {
          content: "◦";
          left: 0.5rem;
          font-size: 1rem;
        }
        
        .prose ul ul ul li {
          padding-left: 1.75rem;
        }
        
        .prose ul ul ul li::before {
          content: "▪";
          left: 0.75rem;
          font-size: 0.875rem;
        }
        
        /* Clean ordered list styling with proper alignment */
        .prose ol {
          counter-reset: prose-counter !important;
          list-style: none !important;
          padding-left: 0 !important;
          margin-left: 0 !important;
        }
        
        .prose ol li {
          counter-increment: prose-counter !important;
          list-style: none !important;
          position: relative !important;
          padding-left: 2.5rem !important;
          margin: 0.75rem 0 !important;
          line-height: 1.7 !important;
        }
        
        .prose ol li::before {
          content: counter(prose-counter) "." !important;
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          font-weight: 600 !important;
          color: #374151 !important;
          width: 2rem !important;
          text-align: left !important;
          font-size: 1.125rem !important;
        }
        
        /* Nested ordered lists */
        .prose ol ol {
          counter-reset: prose-sub-counter !important;
          margin: 0.5rem 0 !important;
        }
        
        .prose ol ol li {
          counter-increment: prose-sub-counter !important;
          padding-left: 3rem !important;
        }
        
        .prose ol ol li::before {
          content: counter(prose-counter) "." counter(prose-sub-counter) "." !important;
          width: 2.5rem !important;
        }
        
        .prose img {
          max-width: 100%;
          height: auto;
          border-radius: 0.75rem;
          margin: 2rem 0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .prose pre {
          background-color: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 1.5rem;
          margin: 2rem 0;
          overflow-x: auto;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875rem;
          line-height: 1.6;
        }
        
        .prose code {
          background-color: #f3f4f6;
          padding: 0.25rem 0.5rem;
          border-radius: 0.375rem;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875rem;
          color: #374151;
        }
        
        /* Responsive typography improvements */
        @media (max-width: 640px) {
          .prose {
            font-size: 1rem;
          }
          
          .prose p {
            font-size: 1rem;
            line-height: 1.7;
            margin: 1.25rem 0;
          }
          
          .prose h1 {
            font-size: 2rem;
            line-height: 1.2;
          }
          
          .prose h2 {
            font-size: 1.75rem;
            line-height: 1.3;
          }
          
          .prose h3 {
            font-size: 1.375rem;
            line-height: 1.4;
          }
          
          .prose h4 {
            font-size: 1.125rem;
            line-height: 1.4;
          }
          
          .prose ul, .prose ol {
            padding-left: 0;
          }
          
          .prose ul li, .prose ol li {
            font-size: 1rem;
            line-height: 1.6;
          }
          
          .prose ul li {
            padding-left: 1rem;
          }
          
          .prose ul li::before {
            left: 0.125rem;
            font-size: 1rem;
          }
          
          .prose ul ul li {
            padding-left: 1.25rem;
          }
          
          .prose ul ul li::before {
            left: 0.375rem;
            font-size: 0.875rem;
          }
          
          .prose ul ul ul li {
            padding-left: 1.5rem;
          }
          
          .prose ul ul ul li::before {
            left: 0.625rem;
            font-size: 0.75rem;
          }
          
          .prose ol li {
            padding-left: 2rem !important;
          }
          
          .prose ol li::before {
            width: 1.5rem !important;
            font-size: 1rem !important;
          }
          
          .ql-editor ul li {
            padding-left: 1rem;
          }
          
          .ql-editor ul li::before {
            left: 0.125rem;
            font-size: 1rem;
          }
          
          .ql-editor ul ul li {
            padding-left: 1.25rem;
          }
          
          .ql-editor ul ul li::before {
            left: 0.375rem;
            font-size: 0.875rem;
          }
          
          .ql-editor ul ul ul li {
            padding-left: 1.5rem;
          }
          
          .ql-editor ul ul ul li::before {
            left: 0.625rem;
            font-size: 0.75rem;
          }
          
          .ql-editor ol li {
            padding-left: 2rem !important;
          }
          
          .ql-editor ol li::before {
            width: 1.5rem !important;
            font-size: 1rem !important;
          }
          
          .prose blockquote {
            padding-left: 1rem;
            font-size: 1rem;
          }
          
          .prose pre {
            padding: 1rem;
            font-size: 0.8rem;
          }
          
          .prose img {
            border-radius: 0.5rem;
            margin: 1.5rem 0;
          }
        }
        
        @media (min-width: 641px) and (max-width: 1024px) {
          .prose p {
            font-size: 1.125rem;
            line-height: 1.75;
          }
          
          .prose h1 {
            font-size: 2.25rem;
          }
          
          .prose h2 {
            font-size: 1.875rem;
          }
          
          .prose h3 {
            font-size: 1.5rem;
          }
        }

        /* Add Quill font styles */
        .ql-editor .ql-font-inter {
          font-family: 'Inter', sans-serif;
        }
        .ql-editor .ql-font-lora {
          font-family: 'Lora', serif;
        }
        .ql-editor .ql-font-noto-sans-jp {
          font-family: 'Noto Sans JP', sans-serif;
        }
        .ql-editor .ql-font-roboto-mono {
          font-family: 'Roboto Mono', monospace;
        }

        .ql-snow .ql-picker.ql-font .ql-picker-label[data-value="inter"]::before,
        .ql-snow .ql-picker.ql-font .ql-picker-item[data-value="inter"]::before {
          content: 'Inter';
          font-family: 'Inter', sans-serif;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-label[data-value="lora"]::before,
        .ql-snow .ql-picker.ql-font .ql-picker-item[data-value="lora"]::before {
          content: 'Lora';
          font-family: 'Lora', serif;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-label[data-value="noto-sans-jp"]::before,
        .ql-snow .ql-picker.ql-font .ql-picker-item[data-value="noto-sans-jp"]::before {
          content: 'Noto Sans JP';
          font-family: 'Noto Sans JP', sans-serif;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-label[data-value="roboto-mono"]::before,
        .ql-snow .ql-picker.ql-font .ql-picker-item[data-value="roboto-mono"]::before {
          content: 'Roboto Mono';
          font-family: 'Roboto Mono', monospace;
        }

        .ql-editor h1 {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          font-weight: 700;
          line-height: 1.2;
          margin: 2rem 0 1.5rem 0;
          color: #111827;
        }
        
        .ql-editor h2 {
          font-family: var(--font-heading);
          font-size: 2rem;
          font-weight: 600;
          line-height: 1.3;
          margin: 1.75rem 0 1.25rem 0;
          color: #111827;
        }
        
        .ql-editor h3 {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 600;
          line-height: 1.4;
          margin: 1.5rem 0 1rem 0;
          color: #111827;
        }
        
        .ql-editor h4 {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 600;
          line-height: 1.4;
          margin: 1.25rem 0 0.75rem 0;
          color: #111827;
        }
        
        .ql-editor p {
          margin: 1rem 0;
          font-size: 1.125rem;
          line-height: 1.8;
          color: #374151;
        }
        
        .ql-editor strong {
          font-weight: 600;
          color: #111827;
        }
        
        .ql-editor em {
          font-style: italic;
        }
        
        .ql-editor u {
          text-decoration: underline;
        }
        
        .ql-editor a {
          color: #2563eb !important;
          text-decoration: underline !important;
          font-weight: 500 !important;
        }
        
        .ql-editor a:hover {
          color: #1d4ed8 !important;
          text-decoration: underline !important;
        }
        
        .ql-editor ul, .ql-editor ol {
          margin: 1.5rem 0;
          padding-left: 0;
        }
        
        .ql-editor ul li, .ql-editor ol li {
          margin: 0.75rem 0;
          font-size: 1.125rem;
          line-height: 1.7;
        }
        
        .ql-editor ul li {
          padding-left: 1.25rem;
          position: relative;
        }
        
        .ql-editor ul li::before {
          content: "•";
          position: absolute;
          left: 0.25rem;
          color: #374151;
          font-weight: bold;
          font-size: 1.125rem;
        }
        
        /* Nested Quill editor unordered lists */
        .ql-editor ul ul {
          margin: 0.5rem 0;
        }
        
        .ql-editor ul ul li {
          padding-left: 1.5rem;
        }
        
        .ql-editor ul ul li::before {
          content: "◦";
          left: 0.5rem;
          font-size: 1rem;
        }
        
        .ql-editor ul ul ul li {
          padding-left: 1.75rem;
        }
        
        .ql-editor ul ul ul li::before {
          content: "▪";
          left: 0.75rem;
          font-size: 0.875rem;
        }
        
        /* Clean Quill editor ordered list styling */
        .ql-editor ol {
          counter-reset: ql-counter !important;
          list-style: none !important;
          padding-left: 0 !important;
          margin-left: 0 !important;
        }
        
        .ql-editor ol li {
          counter-increment: ql-counter !important;
          list-style: none !important;
          position: relative !important;
          padding-left: 2.5rem !important;
          margin: 0.75rem 0 !important;
          line-height: 1.7 !important;
        }
        
        .ql-editor ol li::before {
          content: counter(ql-counter) "." !important;
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          font-weight: 600 !important;
          color: #374151 !important;
          width: 2rem !important;
          text-align: left !important;
          font-size: 1.125rem !important;
        }
        
        /* Nested Quill editor ordered lists */
        .ql-editor ol ol {
          counter-reset: ql-sub-counter !important;
          margin: 0.5rem 0 !important;
        }
        
        .ql-editor ol ol li {
          counter-increment: ql-sub-counter !important;
          padding-left: 3rem !important;
        }
        
        .ql-editor ol ol li::before {
          content: counter(ql-counter) "." counter(ql-sub-counter) "." !important;
          width: 2.5rem !important;
        }
        
        .ql-editor blockquote {
          border-left: 4px solid #e5e7eb;
          padding-left: 1.5rem;
          margin: 2rem 0;
          font-style: italic;
          color: #6b7280;
          font-size: 1.125rem;
        }
        
        .ql-editor pre {
          background-color: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          padding: 1.5rem;
          margin: 2rem 0;
          overflow-x: auto;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875rem;
          line-height: 1.6;
        }
        
        .ql-editor code {
          background-color: #f3f4f6;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875rem;
          color: #374151;
        }
        
        .ql-editor img {
          max-width: 100%;
          height: auto;
          border-radius: 0.5rem;
          margin: 2rem 0;
        }
        
        /* Navigation Styling */
        .nav-link {
          position: relative;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-family: var(--font-heading);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          padding: 0 24px;
          border-right: 1px solid #e0e0e0;
        }
        
        .nav-link:last-child {
          border-right: none;
        }
        
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          margin: 0 auto;
          width: 0;
          height: 2px;
          background: #333;
          transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .nav-link:hover::after {
          width: 80%;
        }
        
        .nav-link.active {
          font-weight: 700;
          border-bottom: 2px solid #333;
        }
        
        .nav-link.active::after {
          width: 80%;
        }
        
        /* Mobile Menu Animation */
        .hamburger-line {
          width: 24px;
          height: 2px;
          background: #000;
          transition: all 0.3s ease;
          transform-origin: center;
        }
        
        .hamburger-open .hamburger-line:nth-child(1) {
          transform: rotate(45deg) translate(6px, 6px);
        }
        
        .hamburger-open .hamburger-line:nth-child(2) {
          opacity: 0;
        }
        
        .hamburger-open .hamburger-line:nth-child(3) {
          transform: rotate(-45deg) translate(6px, -6px);
        }
        
        .mobile-menu-overlay {
          background: rgba(0, 0, 0, 0.9);
          backdrop-filter: blur(20px);
        }
        
        .content-container {
          animation: fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Desktop Navigation */}
      <nav className="hidden lg:block border-b border-gray-100 bg-gradient-to-r from-white/90 via-white/85 to-white/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center group">
              <div className="relative p-2 rounded-lg bg-gradient-to-r from-teal-50/80 to-blue-50/80 backdrop-blur-sm border border-teal-100/50 group-hover:from-teal-100/90 group-hover:to-blue-100/90 group-hover:border-teal-200/70 transition-all duration-300">
                <img 
                  src="https://blog-contents-196342190780.s3.amazonaws.com/logo.png" 
                  alt="Zhou Everwin Blog" 
                  className="h-6 w-auto drop-shadow-sm group-hover:drop-shadow-md transition-all duration-300"
                />
              </div>
            </Link>
            
            <div className="flex items-center">
              {publicPages.map((page, index) => (
                <Link
                  key={page.name}
                  to={page.path === "/" ? "/" : createPageUrl(page.name.replace(" ", ""))}
                  className={`nav-link text-sm ${
                    isActivePage(page.path) ? "active text-black" : "text-gray-600 hover:text-black"
                  }`}
                >
                  {page.name}
                </Link>
              ))}
              
              {user && (
                <>
                  <div className="w-px h-6 bg-gray-200 mx-6" />
                  {adminPages.map((page) => (
                    <Link
                      key={page.name}
                      to={createPageUrl(page.name)}
                      className={`nav-link text-sm ${
                        isActivePage(page.path) ? "active text-black" : "text-gray-600 hover:text-black"
                      }`}
                    >
                      {page.name}
                    </Link>
                  ))}
                </>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              {!isLoading && (
                user ? (
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <UserIcon className="w-4 h-4" />
                      <span className="font-body">{user.full_name}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleLogout}
                      className="font-body text-sm"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                ) : (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="font-body text-sm"
                    onClick={() => window.location.href = '/login'}
                  >
                    Admin Login
                  </Button>
                )
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="lg:hidden border-b border-gray-100 bg-gradient-to-r from-white/90 via-white/85 to-white/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="px-6">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center group">
              <div className="relative p-1.5 rounded-lg bg-gradient-to-r from-teal-50/80 to-blue-50/80 backdrop-blur-sm border border-teal-100/50 group-hover:from-teal-100/90 group-hover:to-blue-100/90 group-hover:border-teal-200/70 transition-all duration-300">
                <img 
                  src="https://blog-contents-196342190780.s3.amazonaws.com/logo.png" 
                  alt="Zhou Everwin Blog" 
                  className="h-6 w-auto drop-shadow-sm group-hover:drop-shadow-md transition-all duration-300"
                />
              </div>
            </Link>
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`flex flex-col justify-center items-center w-8 h-8 space-y-1 ${mobileMenuOpen ? 'hamburger-open' : ''}`}
            >
              <div className="hamburger-line"></div>
              <div className="hamburger-line"></div>
              <div className="hamburger-line"></div>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 mobile-menu-overlay"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-6 right-6 text-white"
              >
                <CloseIcon className="w-8 h-8" />
              </button>
              
              <div className="text-center space-y-8 pt-16">
                {publicPages.map((page, index) => (
                  <motion.div
                    key={page.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={page.path === "/" ? "/" : createPageUrl(page.name.replace(" ", ""))}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block font-heading font-semibold text-2xl tracking-wide uppercase hover:text-gray-300 transition-colors"
                    >
                      {page.name}
                    </Link>
                  </motion.div>
                ))}
                
                {user && (
                  <>
                    <div className="border-t border-gray-600 pt-8 mt-8" />
                    {adminPages.map((page, index) => (
                      <motion.div
                        key={page.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: (publicPages.length + index) * 0.1 }}
                      >
                        <Link
                          to={createPageUrl(page.name)}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block font-heading font-semibold text-2xl tracking-wide uppercase hover:text-gray-300 transition-colors"
                        >
                          {page.name}
                        </Link>
                      </motion.div>
                    ))}
                  </>
                )}
                
                <div className="border-t border-gray-600 pt-8 mt-8">
                  {!isLoading && (
                    user ? (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-center space-x-3 text-gray-300">
                          <UserIcon className="w-5 h-5" />
                          <span className="font-body">{user.full_name}</span>
                        </div>
                        <Button 
                          variant="outline" 
                          onClick={handleLogout}
                          className="font-body text-white border-white hover:bg-white hover:text-black"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Logout
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                      >
                        <Button 
                          variant="outline" 
                          className="font-body text-white border-white hover:bg-white hover:text-black"
                          onClick={() => window.location.href = '/login'}
                        >
                          Admin Login
                        </Button>
                      </motion.div>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="content-container">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-black text-white mt-24">
        <div className="max-w-7xl mx-auto px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <h3 className="font-heading font-bold text-2xl mb-6">Zhou Everwin Blog</h3>
              <p className="font-body text-gray-300 leading-relaxed">
                Sharing thoughts, insights, and discoveries through writing, reviews, and conversations.
              </p>
            </div>
            
            <div>
              <h4 className="font-heading font-semibold text-lg mb-6">Quick Links</h4>
              <div className="space-y-3">
                {publicPages.map((page) => (
                  <Link
                    key={page.name}
                    to={page.path === "/" ? "/" : createPageUrl(page.name.replace(" ", ""))}
                    className="block font-body text-gray-300 hover:text-white transition-colors"
                  >
                    {page.name}
                  </Link>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-heading font-semibold text-lg mb-6">Connect</h4>
              <div className="space-y-3 font-body text-gray-300">
                <p>Follow along for updates and new content.</p>
                <div className="flex space-x-4 mt-4">
                  <a href="https://x.com/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                    <X className="w-5 h-5 text-white" />
                  </a>
                  <a href="https://instagram.com/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                    <Instagram className="w-5 h-5 text-white" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="font-body text-gray-400">
              © 2024 Zhou Everwin Blog. Crafted with attention to detail.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

