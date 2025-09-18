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
          <Label htmlFor="canonical_url" className="font-heading">Canonical URL</Label>
          <Input 
            id="canonical_url" 
            {...control.register("canonical_url")} 
            className="mt-2 font-body"
            placeholder="https://yourblog.com/original-post-url"
          />
           {errors.canonical_url && <p className="text-red-500 text-sm mt-1">{errors.canonical_url.message}</p>}
        </div>
      </CardContent>
    </Card>
  );
}