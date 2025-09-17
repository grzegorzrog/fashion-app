import React, { useState } from 'react';
import { ImageGallery } from '../components/ImageGallery';
import type { Collections, SavedImage } from '../types';
import { getFilterStyle } from '../constants';

interface GalleryScreenProps {
  collections: Collections;
  onCreatePost: (image: SavedImage) => void;
}

export const GalleryScreen: React.FC<GalleryScreenProps> = ({ collections, onCreatePost }) => {
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const collectionNames = Object.keys(collections);

  if (selectedCollection && collections[selectedCollection]) {
    return (
      <div>
        <div className="flex items-center mb-6">
          <button onClick={() => setSelectedCollection(null)} className="flex items-center text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to Lookbooks
          </button>
        </div>
        <h2 className="text-3xl font-bold tracking-tight mb-6">{selectedCollection} ({collections[selectedCollection].length} images)</h2>
        <ImageGallery images={collections[selectedCollection]} onCreatePost={onCreatePost}/>
      </div>
    );
  }

  if (collectionNames.length === 0) {
    return (
      <div className="w-full min-h-[calc(100vh-200px)] flex flex-col items-center justify-center text-center bg-white border border-slate-200 rounded-xl p-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="mt-4 text-lg font-semibold text-slate-700">Your lookbooks are empty</p>
        <p className="text-slate-500 text-sm">Create a new lookbook and review generated images to start saving your favorites.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-bold tracking-tight mb-6">My Lookbooks</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {collectionNames.map(name => {
          const firstImage = collections[name]?.[0];
          return (
            <div key={name} onClick={() => setSelectedCollection(name)} className="group cursor-pointer">
              <div className="relative aspect-[9/16] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 group-hover:ring-2 group-hover:ring-slate-900 transition-all duration-300">
                  {firstImage ? (
                      <img 
                          src={`data:image/png;base64,${firstImage.src}`} 
                          alt={name} 
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          style={getFilterStyle(firstImage.filter)}
                      />
                  ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-1/3 w-1/3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                      </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 p-4">
                      <h3 className="text-white font-bold text-lg">{name}</h3>
                      <p className="text-gray-300 text-sm">{collections[name].length} images</p>
                  </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};