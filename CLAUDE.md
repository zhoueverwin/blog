# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Preview production build
npm run preview
```

## Architecture Overview

This is a **Vite + React** application that serves as a personal blog/portfolio platform built on the **Base44** backend-as-a-service platform.

### Key Technologies
- **Frontend**: React 18, Vite 6, Tailwind CSS
- **UI Components**: Radix UI primitives with custom styling
- **Routing**: React Router DOM
- **Forms**: React Hook Form with Zod validation
- **Rich Text Editor**: React Quill with custom font support
- **Animations**: Framer Motion
- **Backend Integration**: @base44/sdk for API communication

### Project Structure
```
src/
├── api/                 # Base44 API integration
│   ├── base44Client.js  # Base44 client configuration
│   ├── entities.js      # Data entities (Post, ContactSubmission, AuthorProfile)
│   └── integrations.js  # API integrations (LLM, email, file upload)
├── components/          # Reusable UI components
│   ├── ui/             # Radix-based UI primitives
│   ├── seo/            # SEO-related components
│   └── utils/          # Utility components
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
├── pages/              # Page components
│   ├── Layout.jsx      # Main layout with navigation
│   ├── index.jsx       # Router configuration
│   └── [PageName].jsx  # Individual pages
└── utils/              # Utility functions
```

### Base44 Integration

The app uses Base44 SDK for:
- **Authentication**: User management and login flows
- **Data Storage**: Post, contact submissions, author profiles
- **File Uploads**: Image and file handling
- **AI Integration**: LLM capabilities via Core.InvokeLLM
- **Email**: SendEmail integration for notifications

### Key Features
- Multi-page blog with different content types (blog, review, podcast, video)
- Admin dashboard for content management
- SEO optimization with meta tags and Open Graph
- Responsive design with mobile navigation
- Rich text editor with multiple font support
- Contact form with message management
- User authentication and authorization

### Routing System
Pages are dynamically routed based on URL pathnames. The routing logic in `src/pages/index.jsx` maps URL paths to page components using a `PAGES` object.

### Styling Approach
- **Tailwind CSS** for utility-first styling
- **Custom fonts** via Google Fonts CDN
- **Radix UI** components with custom variants
- **Framer Motion** for animations and transitions
- **Responsive design** with mobile-first approach

### Development Patterns
- Components use React hooks for state management
- API calls are handled through Base44 SDK entities
- Form validation with React Hook Form and custom validation
- Error boundaries and loading states throughout
- TypeScript-like patterns with JSDoc comments

### Important Files
- `src/api/base44Client.js`: Base44 SDK configuration
- `src/pages/Layout.jsx`: Main layout with navigation and auth
- `src/pages/PostEditor.jsx`: Rich content editor
- `src/components/seo/`: SEO optimization components
- `src/utils/index.ts`: Utility functions