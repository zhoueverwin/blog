
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ContactSubmission } from "@/api/supabaseEntities";
import { createPageUrl } from "@/utils";
import { useAuthContext } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { Mail, MailOpen, Reply, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0, replied: 0 });
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuthContext();

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate(createPageUrl("Home"));
      return;
    }
    
    loadMessages();
  }, [navigate, user, authLoading]);

  const loadMessages = async () => {
    setIsLoading(true);
    try {
      const allMessages = await ContactSubmission.findMany();
      setMessages(allMessages);
      calculateStats(allMessages);
    } catch (error) {
      console.error("Error loading messages:", error);
    }
    setIsLoading(false);
  };

  const calculateStats = (allMessages) => {
    const total = allMessages.length;
    const unread = allMessages.filter(m => m.status === 'unread').length;
    const read = allMessages.filter(m => m.status === 'read').length;
    const replied = allMessages.filter(m => m.status === 'replied').length;
    setStats({ total, unread, read, replied });
  };

  const handleStatusChange = async (messageId, newStatus) => {
    try {
      await ContactSubmission.update(messageId, { status: newStatus });
      loadMessages();
      if (selectedMessage && selectedMessage.id === messageId) {
        setSelectedMessage({ ...selectedMessage, status: newStatus });
      }
    } catch (error) {
      console.error("Error updating message status:", error);
    }
  };

  const handleDelete = async (messageId) => {
    try {
      await ContactSubmission.delete(messageId);
      loadMessages();
      if (selectedMessage && selectedMessage.id === messageId) {
        setSelectedMessage(null);
      }
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="font-heading font-bold text-4xl mb-2">Contact Messages</h1>
          <p className="font-body text-gray-600">View and manage messages from your blog visitors.</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-medium text-gray-500">Total Messages</h3>
                <Mail className="w-5 h-5 text-gray-400" />
              </div>
              <p className="font-heading font-bold text-3xl mt-2">{stats.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-medium text-gray-500">Unread</h3>
                <Mail className="w-5 h-5 text-red-500" />
              </div>
              <p className="font-heading font-bold text-3xl mt-2">{stats.unread}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-medium text-gray-500">Read</h3>
                <MailOpen className="w-5 h-5 text-blue-500" />
              </div>
              <p className="font-heading font-bold text-3xl mt-2">{stats.read}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-medium text-gray-500">Replied</h3>
                <Reply className="w-5 h-5 text-green-500" />
              </div>
              <p className="font-heading font-bold text-3xl mt-2">{stats.replied}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Messages List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Messages</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  {isLoading ? (
                    Array(5).fill(0).map((_, i) => (
                      <div key={i} className="p-4 animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))
                  ) : messages.map(message => (
                    <div
                      key={message.id}
                      onClick={() => {
                        setSelectedMessage(message);
                        if (message.status === 'unread') {
                          handleStatusChange(message.id, 'read');
                        }
                      }}
                      className={`p-4 cursor-pointer hover:bg-gray-50 border-b ${
                        selectedMessage?.id === message.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="font-body font-medium truncate">{message.name}</p>
                            <Badge variant={
                              message.status === 'unread' ? 'destructive' : 
                              message.status === 'read' ? 'default' : 'secondary'
                            } className="text-xs">
                              {message.status}
                            </Badge>
                          </div>
                          <p className="font-body text-sm text-gray-500 truncate">{message.email}</p>
                          <p className="font-body text-sm text-gray-600 truncate mt-1">{message.message}</p>
                          <p className="font-body text-xs text-gray-400 mt-1">{formatDate(message.created_at)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Message Detail */}
          <div className="lg:col-span-2">
            {selectedMessage ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-heading">Message Details</CardTitle>
                    <div className="flex items-center space-x-2">
                      <select
                        value={selectedMessage.status}
                        onChange={(e) => handleStatusChange(selectedMessage.id, e.target.value)}
                        className="font-body text-sm border border-gray-200 rounded px-2 py-1"
                      >
                        <option value="unread">Unread</option>
                        <option value="read">Read</option>
                        <option value="replied">Replied</option>
                      </select>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-800">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Message</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this message? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(selectedMessage.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="font-heading text-sm font-medium text-gray-500">From</Label>
                      <p className="font-body font-medium">{selectedMessage.name}</p>
                    </div>
                    <div>
                      <Label className="font-heading text-sm font-medium text-gray-500">Email</Label>
                      <p className="font-body">{selectedMessage.email}</p>
                    </div>
                    <div>
                      <Label className="font-heading text-sm font-medium text-gray-500">Date</Label>
                      <p className="font-body">{formatDate(selectedMessage.created_date)}</p>
                    </div>
                    <div>
                      <Label className="font-heading text-sm font-medium text-gray-500">Status</Label>
                      <Badge variant={
                        selectedMessage.status === 'unread' ? 'destructive' : 
                        selectedMessage.status === 'read' ? 'default' : 'secondary'
                      }>
                        {selectedMessage.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="font-heading text-sm font-medium text-gray-500">Message</Label>
                    <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                      <p className="font-body leading-relaxed whitespace-pre-wrap">{selectedMessage.message}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <Button 
                      onClick={() => window.open(`mailto:${selectedMessage.email}?subject=Re: Your message&body=Hi ${selectedMessage.name},%0A%0A`)}
                      className="bg-black hover:bg-gray-800"
                    >
                      <Reply className="w-4 h-4 mr-2" />
                      Reply via Email
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-heading font-bold text-xl mb-2">No Message Selected</h3>
                  <p className="font-body text-gray-500">Select a message from the list to view its details.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
