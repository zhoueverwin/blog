import Layout from "./Layout.jsx";

import Home from "./Home";

import About from "./About";

import Blog from "./Blog";

import Podcasts from "./Podcasts";

import Videos from "./Videos";

import Post from "./Post";

import Dashboard from "./Dashboard";

import PostEditor from "./PostEditor";

import Messages from "./Messages";

import BookReviews from "./BookReviews";

import ProfileEditor from "./ProfileEditor";
import ErrorBoundary from "@/components/ErrorBoundary";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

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
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/About" element={<About />} />
                
                <Route path="/Blog" element={<Blog />} />
                
                <Route path="/Podcasts" element={<Podcasts />} />
                
                <Route path="/Videos" element={<Videos />} />
                
                <Route path="/Post" element={<Post />} />
                <Route path="/:slug" element={<Post />} />
                
                <Route path="/Dashboard" element={<Dashboard />} />
                
                <Route path="/PostEditor" element={
                  <ErrorBoundary>
                    <PostEditor />
                  </ErrorBoundary>
                } />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/BookReviews" element={<BookReviews />} />
                
                <Route path="/ProfileEditor" element={<ProfileEditor />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}