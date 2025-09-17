import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import CharacterLimitedInput from './CharacterLimitedInput';
import TextAreaWithGuide from './TextAreaWithGuide';
import ImageUploader from './ImageUploader';

export default function SEOEditorPanel({ control, setValue, errors }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">SEO & Social Sharing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <CharacterLimitedInput
          control={control}
          name="meta_title"
          label="Meta Title"
          maxLength={60}
          idealMin={50}
        />

        <TextAreaWithGuide
          control={control}
          name="meta_description"
          label="Meta Description"
          maxLength={160}
          idealMin={150}
          placeholder="Create a compelling description that encourages clicks..."
          helperText="Include primary keywords and a clear value proposition."
        />

        <ImageUploader
          control={control}
          name="og_image"
          label="Social Media Preview Image (1200x630px)"
          setValue={setValue}
        />
        
        <div>
          <Label htmlFor="focus_keyword" className="font-heading">Focus Keyword</Label>
          <Input 
            id="focus_keyword" 
            {...control.register("focus_keyword")} 
            className="mt-2 font-body"
            placeholder="e.g., minimalist design trends"
          />
          <p className="text-sm text-gray-600 mt-1">Primary keyword for AI optimization and featured snippets</p>
        </div>

        <div>
          <Label htmlFor="author_credentials" className="font-heading">Author Credentials (E-E-A-T)</Label>
          <Input 
            id="author_credentials" 
            {...control.register("author_credentials")} 
            className="mt-2 font-body"
            placeholder="e.g., Senior Software Engineer & Technology Writer"
          />
          <p className="text-sm text-gray-600 mt-1">Showcase expertise for better E-E-A-T signals</p>
        </div>

        <div>
          <Label htmlFor="author_bio" className="font-heading">Author Bio</Label>
          <TextAreaWithGuide
            control={control}
            name="author_bio"
            label=""
            maxLength={200}
            idealMin={100}
            placeholder="Brief professional background and expertise..."
            helperText="Build trust and authority with your audience"
          />
        </div>

        <div>
          <Label htmlFor="canonical_url" className="font-heading">Canonical URL</Label>
          <Input 
            id="canonical_url" 
            {...control.register("canonical_url")} 
            className="mt-2 font-body"
            placeholder="https://yourblog.com/original-post-url"
          />
           {errors.canonical_url && <p className="text-red-500 text-sm mt-1">{errors.canonical_url.message}</p>}
        </div>

        <div className="border-t pt-4">
          <h4 className="font-heading text-lg mb-4">AI Optimization (2025)</h4>
          
          <div>
            <Label htmlFor="faq_questions" className="font-heading">FAQ Questions (for AI Overviews)</Label>
            <TextAreaWithGuide
              control={control}
              name="faq_questions"
              label=""
              maxLength={500}
              idealMin={100}
              placeholder="What is the main benefit of this approach? How does this work in practice?"
              helperText="Questions that users commonly ask about this topic"
            />
          </div>

          <div>
            <Label htmlFor="how_to_title" className="font-heading">How-to Guide Title</Label>
            <Input 
              id="how_to_title" 
              {...control.register("how_to_title")} 
              className="mt-2 font-body"
              placeholder="e.g., How to Implement Modern SEO in 2025"
            />
            <p className="text-sm text-gray-600 mt-1">For step-by-step content that appears in AI Overviews</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}