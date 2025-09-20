
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';

import { Post } from "@/api/supabaseEntities";
import { uploadFileToSupabase } from "@/api/supabaseClient";
import { useAuthContext } from "@/context/AuthContext";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Loader2, ArrowLeft, Image as ImageIcon, X } from "lucide-react";
import { createPageUrl } from "@/utils";
import SEOEditorPanel from '../components/seo/SEOEditorPanel';
import SEOPreview from '../components/seo/SEOPreview';

// Utility functions for slug generation and validation
const generateSlug = (title) => {
  if (!title) return '';
  return title
    .toString()
    .normalize('NFD') // normalize to NFD (composed form)
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .toLowerCase() // convert to lowercase
    .trim() // trim leading/trailing whitespace
    .replace(/\s+/g, '-') // replace spaces with hyphens
    .replace(/[^\w-]+/g, '') // remove all non-word chars
    .replace(/--+/g, '-') // replace multiple hyphens with single
    .replace(/^-+/, '') // trim - from start of text
    .replace(/-+$/, ''); // trim - from end of text
};

const validateSlug = (slug) => {
  // Regex: starts and ends with alphanumeric, allows hyphens in between, no double hyphens
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
};


export default function PostEditor() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [postId, setPostId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coverImagePreview, setCoverImagePreview] = useState(null);
  const { user, loading: authLoading } = useAuthContext();

  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: "",
      slug: "", // Added slug
      excerpt: "",
      content: "",
      type: "blog",
      status: "draft",
      is_featured: false,
      tags: "",
      cover_image: "",
      youtube_embed: "",
      podcast_embed: "",
      book_rating: 3,
      book_author: "",
      meta_title: "",
      meta_description: "",
      og_image: "",
      canonical_url: "",
      focus_keyword: ""
    }
  });

  const watchedTitle = watch('title');
  const watchedSlug = watch('slug'); // Added watchedSlug
  const watchedMetaTitle = watch('meta_title');
  const watchedMetaDescription = watch('meta_description');
  const watchedOgImage = watch('og_image');
  const selectedType = watch("type");

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate(createPageUrl("Home"));
      return;
    }

    const params = new URLSearchParams(location.search);
    const id = params.get("id");
    if (id) {
      setIsEditing(true);
      setPostId(id);
      loadPost(id);
    }
  }, [navigate, location.search, user, authLoading]);

  // Whitelist the new fonts for Quill
  useEffect(() => {
    const Font = Quill.import('formats/font');
    Font.whitelist = [false, 'inter', 'lora', 'noto-sans-jp', 'roboto-mono']; // false is for the default font
    Quill.register(Font, true);
  }, []);

  // Auto-generate slug when title changes, only if not in editing mode and slug is empty or matches auto-generated
  // This prevents overwriting a manually set slug when editing.
  useEffect(() => {
    if (watchedTitle && !isEditing) {
      const autoSlug = generateSlug(watchedTitle);
      // Only set slug if it hasn't been manually edited or if it's currently matching the auto-generated
      if (!watchedSlug) { // Only set if slug is empty
        setValue('slug', autoSlug);
      }
    } else if (watchedTitle && isEditing) {
      // If editing, only auto-update if the slug field is currently empty
      if (!watchedSlug) {
        const autoSlug = generateSlug(watchedTitle);
        setValue('slug', autoSlug);
      }
    }
  }, [watchedTitle, setValue, isEditing, watchedSlug]);


  const loadPost = async (id) => {
    try {
      const post = await Post.findUnique(id);
      reset({
        ...post,
        youtube_embed: post.youtube_id || '', // Map youtube_id to youtube_embed for the form
        tags: post.tags ? post.tags.join(', ') : '',
        cover_image: post.cover_image || '', // Set cover_image form value
        meta_title: post.meta_title || '',
        meta_description: post.meta_description || '',
        og_image: post.og_image || '',
        canonical_url: post.canonical_url || '',
        focus_keyword: post.focus_keyword || '',
      });
      if (post.cover_image) {
        setCoverImagePreview(post.cover_image);
      }
    } catch (error) {
      console.error("Failed to load post for editing", error);
    }
  };

  const handleCoverImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      try {
        const { file_url } = await uploadFileToSupabase(file);
        setValue("cover_image", file_url, { shouldValidate: true });
      } catch (error) {
        console.error("Error uploading cover image:", error);
      }
    }
  };
  
  const removeCoverImage = () => {
    setCoverImagePreview(null);
    setValue("cover_image", "", { shouldValidate: true });
  }

  // Helper function to extract YouTube video ID from various formats
  const extractYouTubeId = (input) => {
    if (!input) return input;
    
    // If it's already just an ID (no URL or embed code), return as is
    if (!input.includes('youtube.com') && !input.includes('youtu.be') && !input.includes('<iframe')) {
      return input;
    }
    
    // Extract from embed code (iframe src)
    const embedPattern = /src="https:\/\/www\.youtube\.com\/embed\/([^"&\n?#]+)/;
    const embedMatch = input.match(embedPattern);
    if (embedMatch) {
      return embedMatch[1];
    }
    
    // Extract from various YouTube URL formats
    const urlPatterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/
    ];
    
    for (const pattern of urlPatterns) {
      const match = input.match(pattern);
      if (match) {
        return match[1];
      }
    }
    
    return input; // Return original if no pattern matches
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    // Validate slug before submission
    if (!validateSlug(data.slug)) {
      alert('Invalid slug format. Use lowercase letters, numbers, and hyphens only.');
      setIsSubmitting(false);
      return;
    }
    

    const postData = {
      ...data,
      youtube_id: data.youtube_embed ? extractYouTubeId(data.youtube_embed) : data.youtube_embed,
      tags: data.tags ? data.tags.split(',').map(tag => tag.trim()) : [],
      book_rating: data.book_rating ? parseInt(data.book_rating) : null,
      reading_time: Math.ceil(data.content.split(' ').length / 200),
    };
    
    // Remove fields that don't exist in the database schema
    delete postData.youtube_embed;
    delete postData.author_credentials;
    delete postData.author_bio;
    delete postData.faq_questions;
    delete postData.how_to_title;


    try {
      if (isEditing) {
        const result = await Post.update(postId, postData);
      } else {
        const result = await Post.create(postData);
        
        // Navigate to the newly created post using slug
        if (result && result.slug) {
          navigate(`/${result.slug}`);
        } else {
          // Fallback: navigate to dashboard if slug is missing
          navigate(createPageUrl("Dashboard"));
        }
      }
      // For edits, navigate back to dashboard
      if (isEditing) {
        navigate(createPageUrl("Dashboard"));
      }
    } catch (error) {
      console.error("Failed to save post:", error);
      alert(`Failed to save post: ${error.message}. Full error: ${JSON.stringify(error)}`);
    }
    setIsSubmitting(false);
  };
  
  const simpleQuillModules = useMemo(() => ({
    toolbar: [
      ['bold', 'italic', 'underline'],
      ['link']
    ],
  }), []);

  const fullQuillModules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, 4, false] }],
        [{ 'font': [false, 'inter', 'lora', 'noto-sans-jp', 'roboto-mono'] }],
        ['bold', 'italic', 'underline', 'strike', 'blockquote'],
        [{'list': 'ordered'}, {'list': 'bullet'}, {'indent': '-1'}, {'indent': '+1'}],
        ['link', 'image', 'video'],
        [{ 'code-block': true }],
        ['clean']
      ],
    }
  }), []);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <Link to={createPageUrl("Dashboard")} className="group flex items-center text-gray-500 hover:text-black transition-colors font-body">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to Dashboard
            </Link>
          </div>
          
          <h1 className="font-heading font-bold text-4xl mb-8">
            {isEditing ? "Edit Post" : "Create New Post"}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="title" className="font-heading">Title</Label>
                  <Input id="title" {...register("title", { required: "Title is required" })} className="mt-2 font-body" />
                  {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
                </div>
                
                <div>
                  <Label htmlFor="slug" className="font-heading">URL Slug</Label>
                  <div className="mt-2">
                    <div className="flex items-center">
                      <span className="text-gray-500 font-body text-sm mr-2">yoursite.com/</span>
                      <Input 
                        id="slug" 
                        {...register("slug", { 
                          required: "URL slug is required",
                          pattern: {
                            value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                            message: "Slug must contain only lowercase letters, numbers, and hyphens"
                          }
                        })} 
                        className="font-body font-mono text-sm"
                        placeholder="my-amazing-post"
                      />
                    </div>
                    <p className="text-gray-500 text-xs mt-1 font-body">
                      This will be your post's URL. Use lowercase letters, numbers, and hyphens only.
                    </p>
                  </div>
                  {errors.slug && <p className="text-red-500 text-sm mt-1">{errors.slug.message}</p>}
                </div>

                <div>
                  <Label htmlFor="excerpt" className="font-heading">Excerpt / Short Summary</Label>
                  <Controller
                    name="excerpt"
                    control={control}
                    render={({ field }) => (
                      <div className="bg-white mt-2">
                        <ReactQuill 
                          theme="snow" 
                          value={field.value} 
                          onChange={field.onChange}
                          modules={simpleQuillModules}
                          className="h-48 mb-12"
                        />
                      </div>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Content</CardTitle>
              </CardHeader>
              <CardContent>
                 <Controller
                    name="content"
                    control={control}
                    rules={{ required: "Content is required." }}
                    render={({ field }) => (
                      <div className="bg-white">
                        <ReactQuill 
                          theme="snow" 
                          value={field.value} 
                          onChange={field.onChange}
                          modules={fullQuillModules}
                          className="h-96 mb-12"
                        />
                      </div>
                    )}
                  />
                  {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Details & Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="type" className="font-heading">Post Type</Label>
                    <Controller
                      name="type"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger className="w-full mt-2 font-body">
                            <SelectValue placeholder="Select post type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="blog">Blog</SelectItem>
                            <SelectItem value="review">Review</SelectItem>
                            <SelectItem value="podcast">Podcast</SelectItem>
                            <SelectItem value="video">Video</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div>
                    <Label htmlFor="status" className="font-heading">Status</Label>
                    <Controller
                      name="status"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger className="w-full mt-2 font-body">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-4 pt-4 border-t">
                  <Controller
                    name="is_featured"
                    control={control}
                    render={({ field }) => (
                       <Switch
                        id="is_featured"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                  <div>
                    <Label htmlFor="is_featured" className="font-heading">Mark as Featured</Label>
                    <p className="text-sm text-gray-500 font-body">Featured posts appear at the top of the homepage.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Conditional Fields */}
            {selectedType === 'review' && (
              <Card>
                <CardHeader><CardTitle className="font-heading">Book Review Details</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div>
                      <Label htmlFor="book_author" className="font-heading">Book Author</Label>
                      <Input id="book_author" {...register("book_author")} className="mt-2 font-body" />
                    </div>
                    <div>
                      <Label htmlFor="book_rating" className="font-heading">Rating (1-5)</Label>
                      <Input id="book_rating" type="number" step="0.5" min="1" max="5" {...register("book_rating")} className="mt-2 font-body" />
                    </div>
                </CardContent>
              </Card>
            )}
             {selectedType === 'podcast' && (
              <Card>
                <CardHeader><CardTitle className="font-heading">Podcast Details</CardTitle></CardHeader>
                <CardContent>
                  <Label htmlFor="podcast_embed" className="font-heading">Podcast Embed Code</Label>
                  <Textarea id="podcast_embed" {...register("podcast_embed")} className="mt-2 font-body h-32" placeholder="<iframe...>" />
                </CardContent>
              </Card>
            )}
            {selectedType === 'video' && (
              <Card>
                <CardHeader><CardTitle className="font-heading">Video Details</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="youtube_embed" className="font-heading">YouTube Embed Code or Video ID</Label>
                    <Textarea 
                      id="youtube_embed" 
                      {...register("youtube_embed")} 
                      className="mt-2 font-body h-32" 
                      placeholder="Paste YouTube embed code or video ID here..."
                    />
                    <p className="text-sm text-gray-500 mt-2 font-body">
                      You can paste any of these formats:
                      <br />• <strong>Video ID:</strong> <code className="bg-gray-100 px-1 rounded">dQw4w9WgXcQ</code>
                      <br />• <strong>YouTube URL:</strong> <code className="bg-gray-100 px-1 rounded">https://www.youtube.com/watch?v=dQw4w9WgXcQ</code>
                      <br />• <strong>Embed Code:</strong> <code className="bg-gray-100 px-1 rounded text-xs">&lt;iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ"&gt;&lt;/iframe&gt;</code>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="tags" className="font-heading">Tags (comma-separated)</Label>
                  <Input id="tags" {...register("tags")} className="mt-2 font-body" />
                </div>
                <div>
                  <Label htmlFor="cover_image" className="font-heading">Cover Image</Label>
                  <div className="mt-2 flex items-center space-x-6">
                    {coverImagePreview ? (
                      <div className="relative">
                        <img src={coverImagePreview} alt="Cover preview" className="w-48 h-32 object-cover rounded-lg" />
                         <Button type="button" variant="destructive" size="sm" className="absolute -top-2 -right-2 rounded-full h-7 w-7 p-0" onClick={removeCoverImage}>
                            <X className="h-4 w-4" />
                          </Button>
                      </div>
                    ) : (
                       <div className="w-48 h-32 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                         <ImageIcon className="w-8 h-8 text-gray-400" />
                       </div>
                    )}
                    <Input id="cover_image_upload" type="file" onChange={handleCoverImageUpload} accept="image/*" className="hidden"/>
                    <Button type="button" variant="outline" onClick={() => document.getElementById('cover_image_upload').click()}>
                      Upload Image
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <SEOEditorPanel control={control} setValue={setValue} errors={errors} />
            
            <SEOPreview
              title={watchedMetaTitle || watchedTitle}
              metaDescription={watchedMetaDescription}
              ogImage={watchedOgImage}
            />

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isSubmitting} className="bg-black hover:bg-gray-800 text-white font-body px-8 py-3">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {isEditing ? "Update Post" : "Save Post"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
