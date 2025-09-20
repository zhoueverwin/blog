/**
 * Custom Quill Image Handler
 * Handles image uploads in Quill editor by uploading to Supabase storage
 * instead of converting to base64
 */

import { uploadFileToSupabase } from '@/api/supabaseClient';

/**
 * Enhanced custom image handler for Quill editor with better UX
 * @param {File} file - The image file to upload
 * @param {Function} callback - Quill callback function
 */
export const customImageHandler = async (file, callback) => {
  try {
    console.log('🖼️ Uploading image to storage...', file.name, file);
    
    // Create a placeholder image with loading state
    const placeholderUrl = URL.createObjectURL(file);
    
    // Insert placeholder immediately for better UX
    callback(placeholderUrl, 'Uploading...');
    
    // Upload file to Supabase storage
    const { file_url } = await uploadFileToSupabase(file);
    
    console.log('✅ Image uploaded successfully:', file_url);
    
    // Replace placeholder with actual URL
    callback(file_url, 'Uploaded image');
    
    // Clean up blob URL
    URL.revokeObjectURL(placeholderUrl);
    
  } catch (error) {
    console.error('❌ Failed to upload image:', error);
    
    // Remove the failed upload placeholder
    callback('', 'alt');
    
    // Show non-disruptive error (could be enhanced with toast notifications)
    console.error('Image upload failed:', error.message);
  }
};

/**
 * Setup custom image handler for Quill
 * @param {Object} Quill - Quill instance
 */
export const setupQuillImageHandler = (Quill) => {
  // Get the image handler from Quill
  const ImageHandler = Quill.import('formats/image');
  
  // Override the image handler's create method
  const originalCreate = ImageHandler.create;
  
  ImageHandler.create = function(value) {
    // If it's a base64 image, we don't want to allow it
    if (typeof value === 'string' && value.startsWith('data:image/')) {
      console.warn('⚠️ Base64 images are not allowed. Please use the image upload button.');
      return null;
    }
    
    // Use the original create method for storage URLs
    return originalCreate.call(this, value);
  };
  
  // Register the custom image handler
  Quill.register(ImageHandler, true);
};

/**
 * Enhanced Quill modules with custom image handler
 */
export const createQuillModules = (imageHandler) => {
  console.log('🛠️ Creating Quill modules with image handler:', typeof imageHandler);
  return {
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
      handlers: {
        image: imageHandler
      }
    },
    clipboard: {
      // Prevent pasting of base64 images
      matchers: [
        ['img[src^="data:image/"]', function(node, delta) {
          return delta.compose(new Quill.import('delta').retain(delta.length()));
        }]
      ]
    }
  };
};

/**
 * Utility function to check if content has base64 images
 * @param {string} content - HTML content to check
 * @returns {boolean} - True if content contains base64 images
 */
export const hasBase64Images = (content) => {
  if (!content) return false;
  return /data:image\/[a-zA-Z]*;base64,/.test(content);
};

/**
 * Utility function to extract base64 images from content
 * @param {string} content - HTML content to scan
 * @returns {Array} - Array of base64 image objects
 */
export const extractBase64Images = (content) => {
  if (!content) return [];
  
  const base64Regex = /data:image\/([a-zA-Z]*);base64,([^"'\s>]+)/g;
  const images = [];
  let match;
  
  while ((match = base64Regex.exec(content)) !== null) {
    const [fullMatch, format, base64Data] = match;
    images.push({
      fullMatch,
      format: format.toLowerCase(),
      base64Data,
      size: Math.round((base64Data.length * 3) / 4), // Approximate size in bytes
      position: match.index
    });
  }
  
  return images;
};

/**
 * Utility function to migrate base64 images in content to storage
 * @param {string} content - HTML content with base64 images
 * @param {string} postId - Post ID for filename generation
 * @returns {Promise<Object>} - Updated content and migration results
 */
export const migrateBase64ImagesInContent = async (content, postId) => {
  if (!content || !hasBase64Images(content)) {
    return { content, migratedImages: [], errors: [] };
  }
  
  const base64Images = extractBase64Images(content);
  let updatedContent = content;
  const migratedImages = [];
  const errors = [];
  
  for (let i = 0; i < base64Images.length; i++) {
    const image = base64Images[i];
    
    try {
      // Convert base64 to file
      const byteCharacters = atob(image.base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let j = 0; j < byteCharacters.length; j++) {
        byteNumbers[j] = byteCharacters.charCodeAt(j);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const file = new File([byteArray], `image-${i}.${image.format}`, {
        type: `image/${image.format}`
      });
      
      // Upload to storage
      const { file_url } = await uploadFileToSupabase(file);
      
      // Replace base64 with storage URL
      updatedContent = updatedContent.replace(image.fullMatch, file_url);
      
      migratedImages.push({
        original: image.fullMatch,
        newUrl: file_url,
        format: image.format,
        size: image.size
      });
      
      console.log(`✅ Migrated image ${i + 1}/${base64Images.length}: ${file_url}`);
      
    } catch (error) {
      console.error(`❌ Failed to migrate image ${i + 1}:`, error);
      errors.push({
        imageIndex: i,
        error: error.message
      });
    }
  }
  
  return { content: updatedContent, migratedImages, errors };
};
