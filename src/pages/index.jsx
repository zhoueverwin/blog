import Layout from "./Layout.jsx";
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ErrorBoundary from "@/components/ErrorBoundary";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

// Lazy load components for code splitting
const Home = lazy(() => import("./Home"));
const About = lazy(() => import("./About"));
const Blog = lazy(() => import("./Blog"));
const Podcasts = lazy(() => import("./Podcasts"));
const Videos = lazy(() => import("./Videos"));
const Post = lazy(() => import("./Post"));
const Dashboard = lazy(() => import("./Dashboard"));
const PostEditor = lazy(() => import("./PostEditor"));
const Messages = lazy(() => import("./Messages"));
const BookReviews = lazy(() => import("./BookReviews"));
const Robots = lazy(() => import("./Robots"));
const ProfileEditor = lazy(() => import("./ProfileEditor"));
const Login = lazy(() => import("./Login"));

// Loading component for Suspense fallback
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
  </div>
);

const PAGES = {
    
    Home: Home,
    
    About: About,
    
    Blog: Blog,
    
    Podcasts: Podcasts,
    
    Videos: Videos,
    
    Post: Post,
    
    Dashboard: Dashboard,
    
    PostEditor: PostEditor,
    
    Messages: Messages,
    
    BookReviews: BookReviews,
    
    ProfileEditor: ProfileEditor,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Suspense fallback={<LoadingSpinner />}>
                <Routes>            
                    <Route path="/" element={<Home />} />
                    <Route path="/Home" element={<Home />} />
                    <Route path="/About" element={<About />} />
                    <Route path="/Blog" element={<Blog />} />
                    <Route path="/Podcasts" element={<Podcasts />} />
                    <Route path="/Videos" element={<Videos />} />
                    <Route path="/Post" element={<Post />} />
                    <Route path="/:slug" element={<Post />} />
                    
                    <Route path="/Dashboard" element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/PostEditor" element={
                      <ProtectedRoute>
                        <ErrorBoundary>
                          <PostEditor />
                        </ErrorBoundary>
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/Messages" element={
                      <ProtectedRoute>
                        <Messages />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/BookReviews" element={<BookReviews />} />
                    <Route path="/robots.txt" element={<Robots />} />
                    
                    <Route path="/ProfileEditor" element={
                      <ProtectedRoute>
                        <ProfileEditor />
                      </ProtectedRoute>
                    } />
                </Routes>
            </Suspense>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/*" element={<PagesContent />} />
                </Routes>
            </Suspense>
        </Router>
    );
}