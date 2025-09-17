import React, { useRef, useCallback } from 'react';
import type { UploadedFile } from '../types';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // remove the "data:mime/type;base64," part
    };
    reader.onerror = error => reject(error);
  });
};

interface ImageUploaderProps {
  onFileAdd: (file: UploadedFile) => void;
  aspectRatioClass?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileAdd, aspectRatioClass = 'h-[100px]' }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        const previewUrl = URL.createObjectURL(file);
        
        onFileAdd({
          name: file.name,
          type: file.type,
          size: file.size,
          base64,
          previewUrl,
        });
      } catch (error) {
        console.error("Error processing file", error);
      } finally {
          if (fileInputRef.current) {
              fileInputRef.current.value = '';
          }
      }
    }
  }, [onFileAdd]);

  const handleAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      <div
        className={`relative bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-slate-400 hover:bg-slate-100 transition-colors duration-300 group flex flex-col items-center justify-center ${aspectRatioClass}`}
        onClick={handleAreaClick}
      >
        <div className="flex flex-col items-center justify-center space-y-1 text-slate-500">
           <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-slate-400 group-hover:text-slate-500 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
           </svg>
          <p className="font-semibold text-sm text-slate-800">Add clothing image</p>
          <p className="text-xs">PNG, JPG, or WEBP (Max 5MB)</p>
        </div>
      </div>
    </>
  );
};