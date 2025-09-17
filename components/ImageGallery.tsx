import React from 'react';
import type { SavedImage } from '../types';
import { getFilterStyle } from '../constants';

interface ImageGalleryProps {
  images: SavedImage[];
  onCreatePost: (image: SavedImage) => void;
}

const downloadImage = (image: SavedImage) => {
  const link = document.createElement('a');
  link.href = `data:image/png;base64,${image.src}`;
  link.download = `lookbook-image-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const ImageGallery: React.FC<ImageGalleryProps> = ({ images, onCreatePost }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
      {images.map((image, index) => (
        <div key={index} className="relative group overflow-hidden rounded-xl shadow-lg aspect-[9/16]">
          <img
            src={`data:image/png;base64,${image.src}`}
            alt={`Generated lookbook image ${index + 1}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            style={getFilterStyle(image.filter)}
          />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4 space-x-3">
            <button
                onClick={() => downloadImage(image)}
                title="Download Image"
                className="flex items-center justify-center h-12 w-12 bg-black/40 backdrop-blur-sm hover:bg-black/60 text-white font-bold rounded-full transition-all duration-200 transform hover:scale-110"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
             <button
                onClick={() => onCreatePost(image)}
                title="Create Instagram Post"
                className="flex items-center justify-center h-12 w-12 bg-white hover:bg-slate-200 text-slate-900 font-bold rounded-full transition-all duration-200 transform hover:scale-110 shadow-md"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                    <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};