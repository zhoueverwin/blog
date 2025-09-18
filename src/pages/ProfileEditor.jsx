import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// Setup custom image handler for Quill
setupQuillImageHandler(Quill);

import { AuthorProfile } from "@/api/supabaseEntities";
import { uploadFileToSupabase } from "@/api/supabaseClient";
import { useAuthContext } from "@/context/AuthContext";
import { customImageHandler, createQuillModules, setupQuillImageHandler } from "@/utils/quillImageHandler";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Loader2, ArrowLeft, Image as ImageIcon, X } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function ProfileEditor() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const { user, loading: authLoading } = useAuthContext();

  const { register, handleSubmit, control, setValue, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate(createPageUrl("Home"));
      return;
    }
    
    loadProfile();
  }, [navigate, user, authLoading]);

  const loadProfile = async () => {
    try {
      const profiles = await AuthorProfile.findMany();
      if (profiles.length > 0) {
        const existingProfile = profiles[0];
        setProfile(existingProfile);
        reset(existingProfile);
        if (existingProfile.avatar_url) {
          setProfileImagePreview(existingProfile.avatar_url);
        }
      }
    } catch (error) {
      console.error("Failed to load profile", error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImagePreview(URL.createObjectURL(file));
      try {
        const { file_url } = await uploadFileToSupabase(file);
        setValue("avatar_url", file_url, { shouldValidate: true });
      } catch (error) {
        console.error("Error uploading image:", error);
      }
    }
  };
  
  const removeImage = () => {
    setProfileImagePreview(null);
    setValue("avatar_url", "", { shouldValidate: true });
  }

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      console.log("Submitting profile data:", data);
      console.log("Current profile state:", profile);
      
      if (profile) { // If profile exists, update it
        console.log("Updating existing profile with ID:", profile.id);
        const result = await AuthorProfile.update(profile.id, data);
        console.log("Update result:", result);
      } else { // Otherwise, create a new one
        console.log("Creating new profile");
        const result = await AuthorProfile.create(data);
        console.log("Create result:", result);
      }
      navigate(createPageUrl("Dashboard"));
    } catch (error) {
      console.error("Failed to save profile:", error);
    }
    setIsSubmitting(false);
  };
  
  const quillModules = useMemo(() => 
    createQuillModules(customImageHandler), []);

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
          
          <h1 className="font-heading font-bold text-4xl mb-8">Edit Public Profile</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader><CardTitle className="font-heading">Author Details</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="name" className="font-heading">Display Name</Label>
                  <Input id="name" {...register("name", { required: true })} className="mt-2" />
                </div>
                 <div>
                  <Label htmlFor="avatar_url" className="font-heading">Profile Image</Label>
                  <div className="mt-2 flex items-center space-x-6">
                    {profileImagePreview ? (
                      <div className="relative">
                        <img src={profileImagePreview} alt="Preview" className="w-32 h-32 object-cover rounded-full" />
                         <Button type="button" variant="destructive" size="sm" className="absolute top-0 right-0 rounded-full h-7 w-7 p-0" onClick={removeImage}>
                            <X className="h-4 w-4" />
                          </Button>
                      </div>
                    ) : (
                       <div className="w-32 h-32 rounded-full border-2 border-dashed bg-gray-100 flex items-center justify-center">
                         <ImageIcon className="w-8 h-8 text-gray-400" />
                       </div>
                    )}
                    <Input id="cover_image_upload" type="file" onChange={handleImageUpload} accept="image/*" className="hidden"/>
                    <Button type="button" variant="outline" onClick={() => document.getElementById('cover_image_upload').click()}>
                      Upload Image
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="font-heading">About Page Content</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                 <div>
                    <Label htmlFor="bio">Bio Content</Label>
                    <Controller
                      name="bio"
                      control={control}
                      render={({ field }) => (
                        <div className="bg-white mt-2">
                           <ReactQuill theme="snow" value={field.value} onChange={field.onChange} modules={quillModules} className="h-64 mb-12" />
                        </div>
                      )}
                    />
                  </div>
              </CardContent>
            </Card>

             <Card>
              <CardHeader><CardTitle className="font-heading">Quick Facts</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" {...register("location")} className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="tagline">Tagline</Label>
                    <Input id="tagline" {...register("tagline")} className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="hobby">Hobby / Interest</Label>
                    <Input id="hobby" {...register("hobby")} className="mt-2" />
                  </div>
                  <div>
                    <Label htmlFor="email">Public Email</Label>
                    <Input id="email" {...register("email")} className="mt-2" />
                  </div>
              </CardContent>
            </Card>

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isSubmitting} className="bg-black text-white px-8">
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Save className="mr-2" />}
                Save Profile
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}