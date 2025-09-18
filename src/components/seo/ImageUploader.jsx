
import React, { useState, useEffect } from 'react';
import { Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { uploadFileToSupabase } from '@/api/supabaseClient';

export default function ImageUploader({
  control,
  name,
  label,
  setValue,
  aspectRatio = '1200 / 630'
}) {
  const [preview, setPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Initialize preview with existing value when editing
  useEffect(() => {
    const subscription = control.watch((value, { name: fieldName }) => {
      if (fieldName === name && value[name] && !preview) {
        setPreview(value[name]);
      }
    });
    return () => subscription.unsubscribe();
  }, [control, name, preview]);

  const handleImageUpload = async (e, field) => {
    const file = e.target.files[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);

      try {
        const { file_url } = await uploadFileToSupabase(file);
        setValue(name, file_url, { shouldValidate: true });
        field.onChange(file_url);
      } catch (error) {
        console.error("Error uploading image:", error);
        alert("Failed to upload image. Please try again.");
      }
      setIsUploading(false);
    }
  };

  const removeImage = (field) => {
    setPreview(null);
    setValue(name, '', { shouldValidate: true });
    field.onChange('');
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const imageSrc = preview || field.value;

        return (
          <div>
            <Label className="font-heading">{label}</Label>
            <div className="mt-2 flex items-center space-x-6">
              <div
                className="w-48 h-auto bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden"
                style={{ aspectRatio }}
              >
                {imageSrc ? (
                  <div className="relative">
                    <img src={imageSrc} alt="Preview" className="w-full h-full object-cover" />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 rounded-full h-7 w-7 p-0"
                      onClick={() => removeImage(field)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <ImageIcon className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <Input
                id={`${name}_upload`}
                type="file"
                onChange={(e) => handleImageUpload(e, field)}
                accept="image/*"
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById(`${name}_upload`).click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Upload Image'
                )}
              </Button>
            </div>
          </div>
        );
      }}
    />
  );
}
