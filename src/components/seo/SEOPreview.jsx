import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe } from 'lucide-react';

export default function SEOPreview({ title, metaDescription, ogImage }) {
  const siteUrl = "yourblog.com";
  const postSlug = title ? title.toLowerCase().replace(/\s+/g, '-').slice(0, 50) : "new-post";

  // Truncate text for realistic preview
  const truncate = (str, num) => {
    if (!str) return '';
    if (str.length <= num) return str;
    // a small change to prevent leaving a hanging space
    const subString = str.substring(0, num);
    return subString.substring(0, subString.lastIndexOf(" ")) + "...";
  };
  
  const finalTitle = title || 'Your Post Title Here...';
  const finalMetaDescription = metaDescription || "This is where your meta description will appear. Write a compelling summary to encourage clicks!";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Live Preview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Google Preview */}
        <div>
          <h4 className="font-heading font-semibold mb-4 text-lg">Google Search Preview</h4>
          <div className="p-4 border rounded-lg bg-white shadow-sm">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center border">
                 <Globe className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <p className="font-body text-sm font-semibold text-gray-800">{siteUrl}</p>
                <p className="font-body text-xs text-gray-500">{siteUrl} › {postSlug}</p>
              </div>
            </div>
            <h3 className="text-blue-700 text-xl font-body mt-2 truncate hover:underline cursor-pointer">
              {truncate(finalTitle, 60)}
            </h3>
            <p className="text-gray-600 font-body text-sm mt-1">
              {truncate(finalMetaDescription, 160)}
            </p>
          </div>
        </div>

        {/* Social Media Preview */}
        <div>
          <h4 className="font-heading font-semibold mb-4 text-lg">Social Media Preview (X/Twitter)</h4>
          <div className="border rounded-lg max-w-md mx-auto overflow-hidden shadow-sm bg-gray-50">
            <div 
              className="aspect-[1.91/1] bg-gray-200 flex items-center justify-center"
              style={{ backgroundImage: `url(${ogImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
              {!ogImage && <p className="text-gray-500 font-body text-sm px-4 text-center">Your 1200x630px social image will appear here</p>}
            </div>
            <div className="p-3 border-t bg-white">
              <p className="text-gray-500 text-sm font-body truncate">{siteUrl}</p>
              <h5 className="font-bold font-body mt-1 truncate text-gray-900">{truncate(finalTitle, 70)}</h5>
              <p className="text-gray-600 text-sm font-body mt-1 h-10">
                {truncate(finalMetaDescription, 100)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}