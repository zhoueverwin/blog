import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ContactSubmission } from '@/api/supabaseEntities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Send, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ContactForm({ setDialogOpen }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // null, 'success', 'error'
  
  const { register, handleSubmit, formState: { errors } } = useForm();
  
  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setSubmitStatus(null);
    try {
      await ContactSubmission.create({
        name: data.name,
        email: data.email,
        message: data.message,
        status: "unread"
      });
      setSubmitStatus('success');
    } catch (error) {
      console.error("Failed to save contact submission:", error);
      setSubmitStatus('error');
    }
    setIsSubmitting(false);
  };
  
  if (submitStatus === 'success') {
    return (
      <div className="text-center p-8">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
        <h3 className="font-heading font-bold text-2xl mb-4">Message Sent!</h3>
        <p className="font-body text-gray-600 mb-6">
          Thank you for reaching out. I'll get back to you as soon as possible.
        </p>
        <Button onClick={() => setDialogOpen(false)} className="bg-black hover:bg-gray-800">Close</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name" className="font-heading">Your Name</Label>
        <Input id="name" {...register("name", { required: "Your name is required." })} />
        {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="email" className="font-heading">Your Email</Label>
        <Input id="email" type="email" {...register("email", { required: "A valid email is required." })} />
        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="message" className="font-heading">Message</Label>
        <Textarea id="message" {...register("message", { required: "Please enter a message." })} rows={5} />
        {errors.message && <p className="text-red-500 text-sm">{errors.message.message}</p>}
      </div>
      
      {submitStatus === 'error' && (
        <Alert variant="destructive">
          <AlertDescription>
            Sorry, there was an error sending your message. Please try again later.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} className="bg-black hover:bg-gray-800 text-white font-body w-full sm:w-auto">
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Send Message
            </>
          )}
        </Button>
      </div>
    </form>
  );
}