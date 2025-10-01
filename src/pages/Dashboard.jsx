
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Post, ContactSubmission } from "@/api/supabaseEntities";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Eye, FileText, CheckCircle, Edit3, Mail, User as UserIcon, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useAuthContext } from "@/context/AuthContext";
import SimpleAnalyticsDashboard from "@/components/analytics/SimpleAnalyticsDashboard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0 });
  const [messageStats, setMessageStats] = useState({ unread: 0 });
  const [activeTab, setActiveTab] = useState('content'); // 'content' or 'analytics'
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuthContext();

  useEffect(() => {
    const checkAuthAndLoad = async () => {
      if (authLoading) return;
      
      if (!user) {
        navigate(createPageUrl("Home"));
        return;
      }
      
      loadData();
    };
    checkAuthAndLoad();
  }, [navigate, user, authLoading]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Fetch posts
      const allPosts = await Post.findMany();
      setPosts(allPosts);
      calculateStats(allPosts);

      // Fetch messages
      const allMessages = await ContactSubmission.findMany();
      const unreadCount = allMessages.filter(m => m.status === 'unread').length;
      setMessageStats({ unread: unreadCount });

    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
    setIsLoading(false);
  };

  const calculateStats = (allPosts) => {
    const total = allPosts.length;
    const published = allPosts.filter(p => p.status === 'published').length;
    const drafts = total - published;
    setStats({ total, published, drafts });
  };

  const handleDelete = async (postId) => {
    try {
      await Post.delete(postId);
      loadData(); // Refresh list after delete
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Header */}
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8"
                >
                  <div>
                    <h1 className="font-inter font-bold text-4xl mb-1">Dashboard</h1>
                    <p className="font-inter text-gray-600">Manage your content and view site statistics.</p>
                  </div>
                  <div className="flex items-center space-x-2 mt-4 md:mt-0">
                     <Link to={createPageUrl("ProfileEditor")}>
                        <Button variant="outline">
                          <UserIcon className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      </Link>
                    <Link to={createPageUrl("PostEditor")}>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        New Post
                      </Button>
                    </Link>
                  </div>
                </motion.div>
        
                {/* Tab Navigation */}
                <div className="border-b border-gray-200 mb-8">
                  <div className="flex space-x-6">
                    <button
                      onClick={() => setActiveTab('content')}
                      className={`px-1 py-3 font-inter font-medium text-sm relative ${ 
                        activeTab === 'content'
                          ? 'text-primary'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      Content
                      {activeTab === 'content' && <motion.div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" layoutId="underline" />}
                    </button>
                    <button
                      onClick={() => setActiveTab('analytics')}
                      className={`px-1 py-3 font-inter font-medium text-sm relative ${
                        activeTab === 'analytics'
                          ? 'text-primary'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      Analytics
                      {activeTab === 'analytics' && <motion.div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" layoutId="underline" />}
                    </button>
                  </div>
                </div>
        {/* Analytics Dashboard */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <SimpleAnalyticsDashboard />
          </motion.div>
        )}

        {/* Content Management (original dashboard) */}
        {activeTab === 'content' && (
          <>
            {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-inter text-sm font-medium text-gray-500">Total Posts</h3>
              <FileText className="w-5 h-5 text-gray-400" />
            </div>
            <p className="font-inter font-bold text-3xl mt-2">{stats.total}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-inter text-sm font-medium text-gray-500">Published</h3>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="font-inter font-bold text-3xl mt-2">{stats.published}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-inter text-sm font-medium text-gray-500">Drafts</h3>
              <Edit3 className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="font-inter font-bold text-3xl mt-2">{stats.drafts}</p>
          </motion.div>
          <Link to={createPageUrl("Messages")} className="block">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="bg-white p-6 rounded-lg border border-gray-200 hover:border-primary transition-colors h-full">
              <div className="flex items-center justify-between">
                <h3 className="font-inter text-sm font-medium text-gray-500">Unread Messages</h3>
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <p className="font-inter font-bold text-3xl mt-2">{messageStats.unread}</p>
            </motion.div>
          </Link>
        </div>

        {/* Posts Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="font-inter font-bold text-2xl mb-4">All Content</h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-inter">Title</TableHead>
                  <TableHead className="font-inter">Type</TableHead>
                  <TableHead className="font-inter">Status</TableHead>
                  <TableHead className="font-inter">Date Created</TableHead>
                  <TableHead className="text-right font-inter">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <TableRow key={i} className="animate-pulse">
                      <TableCell><div className="h-4 bg-gray-200 rounded w-3/4"></div></TableCell>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-1/2"></div></TableCell>
                      <TableCell><div className="h-6 w-20 bg-gray-200 rounded-full"></div></TableCell>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-1/2"></div></TableCell>
                      <TableCell><div className="h-8 bg-gray-200 rounded w-full"></div></TableCell>
                    </TableRow>
                  ))
                ) : posts.map(post => (
                  <TableRow key={post.id} className="font-inter">
                    <TableCell className="font-medium max-w-xs truncate">{post.title}</TableCell>
                    <TableCell className="capitalize text-gray-600">{post.type || 'blog'}</TableCell>
                    <TableCell>
                      <Badge variant={post.status === 'published' ? 'default' : 'secondary'} className={post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                        {post.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">{formatDate(post.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end items-center space-x-1">
                        <Link to={post.slug ? `/${post.slug}` : `/Post?id=${post.id}`} target="_blank">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Link to={createPageUrl(`PostEditor?id=${post.id}`)}>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the post "{post.title}". This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(post.id)} className="bg-red-600 hover:bg-red-700">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
