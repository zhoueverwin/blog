# Ink Insight Blog - Technology Stack

## Overview

This document outlines the comprehensive technology stack used in the Ink Insight blog application, a modern, full-stack blogging platform.

## Frontend Technologies

### Core Framework
- **React 18.2.0** - Modern JavaScript library for building user interfaces
- **Vite 6.1.0** - Next-generation frontend build tool and development server
- **React Router DOM 7.2.0** - Declarative routing for React applications

### Styling & UI Components
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **Tailwind CSS Animate** - Animation utilities for Tailwind
- **Radix UI Components** - Unstyled, accessible component primitives
  - @radix-ui/react-dialog, dropdown-menu, and other core components
- **Lucide React 0.475.0** - Beautiful & consistent icon toolkit
- **Framer Motion 12.4.7** - Production-ready motion library for React

### Form Management & Validation
- **React Hook Form 7.54.2** - Performant, flexible forms with easy-to-use validation
- **Zod 3.24.2** - TypeScript-first schema declaration and validation library
- **@hookform/resolvers 4.1.2** - Validation resolver for React Hook Form

### Rich Text Editor
- **React Quill 2.0.0** - Powerful rich text editor component

### Utilities
- **clsx 2.1.1** - Tiny utility for constructing className strings conditionally
- **tailwind-merge 3.0.2** - Merge Tailwind CSS classes without style conflicts
- **class-variance-authority 0.7.1** - Type-safe utility for creating CSS classes

## Backend & Infrastructure

### Database & Backend Services
- **Supabase** - Open source Firebase alternative with Postgres database
  - Real-time database with Row Level Security
  - Authentication and user management
  - File storage capabilities
  - RESTful API generation

### Cloud Infrastructure (AWS)
- **Amazon S3** - Object storage for static website hosting
- **Amazon CloudFront** - Global content delivery network (CDN)
- **AWS Lambda** - Serverless compute for analytics backend (available but not integrated)
- **Amazon API Gateway** - REST API management (available but not integrated)
- **Amazon DynamoDB** - NoSQL database for analytics data (available but not integrated)

### Authentication & Security
- **Supabase Auth** - Built-in authentication system
- **JWT Decode 4.0.0** - Browser library to decode JSON Web Tokens

## Development Tools

### Build & Bundling
- **Vite** - Fast build tool with hot module replacement
- **ESLint 9.19.0** - JavaScript/TypeScript linting
- **PostCSS 8.5.3** - CSS processing with autoprefixer

### Package Management
- **npm** - Node package manager
- **Node.js 18+** - JavaScript runtime

### Deployment & CI/CD
- **AWS CLI** - Command line interface for AWS services
- **Custom deployment scripts** - Automated build and deploy processes

## Analytics & Monitoring

### Analytics
- **PostHog 1.265.1** - Product analytics for basic tracking
- **AWS CloudWatch RUM** - Real user monitoring infrastructure (configured but using mock data)
- **Custom analytics dashboard** - Built-in analytics visualization with mock data

## SEO & Content Optimization

### SEO Tools
- **React Helmet Async 2.0.5** - Document head management for SEO
- **Custom sitemap generation** - Automated XML sitemap creation
- **Meta tag optimization** - Dynamic meta description and OpenGraph tags

### Performance Optimization
- **Code splitting** - Vite's built-in chunk optimization
- **Image optimization** - Supabase storage with CDN delivery
- **Lazy loading** - Component and image lazy loading

## Security Features

### Application Security
- **Row Level Security (RLS)** - Database-level access control
- **CORS configuration** - Cross-origin resource sharing management
- **Input validation** - Comprehensive form validation with Zod

### Infrastructure Security
- **AWS WAF** - Web application firewall with Bot Control and rate limiting (ACTIVE)
- **CloudFront security headers** - Enhanced security headers
- **S3 bucket policies** - Secure static asset delivery

## Development Features

### Developer Experience
- **Hot reload** - Instant feedback during development
- **Component library** - Consistent UI components with Radix
- **Responsive design** - Mobile-first responsive layouts

### Code Organization
- **Modular architecture** - Well-structured component hierarchy
- **Custom hooks** - Reusable React hooks for common functionality
- **Context providers** - Global state management with React Context
- **Utility functions** - Shared utility libraries

## Deployment Architecture

### Production Environment
- **Static hosting** - S3 + CloudFront for global delivery
- **CDN caching** - Optimized content delivery with CloudFront
- **Environment-specific configs** - Separate dev/staging/prod environments
- **Automated deployment** - Script-based deployment process

## Key Integrations

### Third-Party Services
- **Supabase** - Database, auth, and storage
- **PostHog** - Product analytics

### Available Backend Services (Not Currently Integrated)
- **Analytics backend** - Custom Lambda functions for data processing
- **AWS WAF** - Web application firewall configuration available
- **CloudWatch monitoring** - Infrastructure monitoring configured

## Development Philosophy

This stack was chosen for its:
- **Performance** - Fast loading with Vite and CloudFront CDN
- **Scalability** - Serverless-ready architecture
- **Developer Experience** - Modern tools and comprehensive documentation
- **Security** - Multi-layered security approach
- **Cost Efficiency** - Pay-per-use pricing with AWS and Supabase

The technology stack represents a modern blogging platform with available backend infrastructure for future expansion.
