import React, { useState } from 'react';
import type { UploadedFile } from '../types';

interface SampleImagesProps {
  onSelect: (file: UploadedFile) => void;
  imageUrls: string[];
}

const urlToUploadedFile = async (url: string, index: number): Promise<UploadedFile> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.statusText}`);
  }
  const blob = await response.blob();
  const file = new File([blob], `sample-image-${index}.jpg`, { type: blob.type || 'image/jpeg' });

  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // remove the "data:mime/type;base64," part
    };
    reader.onerror = error => reject(error);
  });

  const previewUrl = URL.createObjectURL(file);

  return {
    name: file.name,
    type: file.type,
    size: file.size,
    base64,
    previewUrl,
  };
};

export const SampleImages: React.FC<SampleImagesProps> = ({ onSelect, imageUrls }) => {
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null);

  const handleSelect = async (url: string, index: number) => {
    setLoadingIndex(index);
    try {
      const uploadedFile = await urlToUploadedFile(url, index);
      onSelect(uploadedFile);
    } catch (error) {
      console.error("Error processing sample image:", error);
      // You could add a user-facing error message here
    } finally {
      setLoadingIndex(null);
    }
  };

  return (
    <div className="mt-4">
      <p className="text-sm font-semibold text-slate-800 mb-3 text-center">Or select a sample</p>
      <div className="grid grid-cols-5 gap-2">
        {imageUrls.map((url, index) => (
          <div key={url} className="relative aspect-square">
            <button
              onClick={() => handleSelect(url, index)}
              disabled={loadingIndex !== null}
              className="w-full h-full rounded-lg overflow-hidden border-2 border-transparent hover:ring-2 hover:ring-slate-400 focus:ring-2 focus:ring-slate-400 focus:outline-none transition-all duration-200 disabled:opacity-50 disabled:cursor-wait group"
              aria-label={`Select sample image ${index + 1}`}
            >
              <img src={url} alt={`Sample ${index + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
            </button>
            {loadingIndex === index && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-lg">
                <svg className="animate-spin h-5 w-5 text-slate-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};