import React, { useState, useMemo } from 'react';
import { FolderSelectModal } from '../components/FolderSelectModal';
import { FILTERS, getFilterStyle } from '../constants';
import type { FilterType, SavedImage } from '../types';

interface ReviewScreenProps {
  images: string[];
  onReviewComplete: () => void;
  onSaveImage: (image: SavedImage, collectionName: string) => void;
  initialCollections: string[];
}

type ReviewAction = 'approve' | 'reject' | null;

export const ReviewScreen: React.FC<ReviewScreenProps> = ({ images, onReviewComplete, onSaveImage, initialCollections }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [action, setAction] = useState<ReviewAction>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentFilter, setCurrentFilter] = useState<FilterType>('None');
  
  const totalImages = useMemo(() => images.length, [images]);
  const currentImage = images[currentIndex];

  const handleNext = (chosenAction: ReviewAction) => {
    setAction(chosenAction);
    setTimeout(() => {
      if (currentIndex + 1 >= totalImages) {
        onReviewComplete();
      } else {
        setCurrentIndex(currentIndex + 1);
        setAction(null);
        setCurrentFilter('None'); // Reset filter for the next image
      }
    }, 300); // match animation duration
  };

  const handleApprove = () => {
    setIsModalOpen(true);
  };
  
  const handleReject = () => {
    handleNext('reject');
  };

  const handleSave = (collectionName: string) => {
    onSaveImage({ src: currentImage, filter: currentFilter }, collectionName);
    setIsModalOpen(false);
    handleNext('approve');
  }

  const getCardStyle = () => {
    if (action === 'approve') {
      return { transform: 'translateX(100px) scale(1.05)', opacity: 0 };
    }
    if (action === 'reject') {
      return { transform: 'translateX(-100px) scale(0.95)', opacity: 0 };
    }
    return {};
  };

  if(!currentImage) {
    return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-bold">No images to review.</h2>
        </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center w-full min-h-[calc(100vh-200px)]">
      <h2 className="text-3xl font-bold tracking-tight mb-8">Review Your Creations</h2>
      
      <div className="relative w-full max-w-xl flex justify-center items-center mb-6">
        <button onClick={handleReject} className="group absolute left-0 z-10 flex items-center justify-center w-20 h-20 bg-white border-2 border-red-300 rounded-full transition-all duration-300 hover:bg-red-50 hover:scale-110 transform -translate-x-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500 group-hover:text-red-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>

        <div className="relative w-full max-w-lg aspect-[9/16]">
            <div 
            className="absolute inset-0 bg-white border border-slate-200 rounded-2xl shadow-md transition-transform duration-300"
            style={{ transform: 'rotate(6deg)' }}
            ></div>
            <div 
            className="absolute inset-0 bg-white border border-slate-200 rounded-2xl shadow-md transition-transform duration-300"
            style={{ transform: 'rotate(-3deg)' }}
            ></div>
            <div
            key={currentIndex}
            className="relative w-full h-full transition-all duration-300 ease-in-out"
            style={getCardStyle()}
            >
            <img
                src={`data:image/png;base64,${currentImage}`}
                alt={`Review image ${currentIndex + 1}`}
                className="w-full h-full object-contain rounded-2xl shadow-2xl border-2 border-slate-300 transition-all duration-300"
                style={getFilterStyle(currentFilter)}
            />
            <div className="absolute top-4 right-4 bg-black/50 text-white text-xs font-bold px-3 py-1 rounded-full">
                {currentIndex + 1} / {totalImages}
            </div>
            </div>
        </div>

        <button onClick={handleApprove} className="group absolute right-0 z-10 flex items-center justify-center w-20 h-20 bg-white border-2 border-slate-300 rounded-full transition-all duration-300 hover:bg-slate-100 hover:scale-110 transform translate-x-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-600 group-hover:text-slate-800 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
        </button>
      </div>

      <div className="flex justify-center gap-2 mb-8 flex-wrap max-w-xl">
        {images.map((img, index) => (
          <button 
            key={index} 
            onClick={() => { setCurrentIndex(index); setCurrentFilter('None'); }}
            className={`w-16 h-24 rounded-lg overflow-hidden transition-opacity duration-200 focus:outline-none ${currentIndex === index ? 'ring-2 ring-offset-2 ring-slate-900' : 'hover:opacity-80'}`}
          >
            <img 
              src={`data:image/png;base64,${img}`} 
              alt={`Thumbnail ${index + 1}`} 
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

       <div className="mb-8 w-full max-w-lg">
        <label className="block text-sm font-semibold text-center text-slate-800 mb-3">Apply a Filter</label>
        <div className="flex flex-wrap justify-center gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.name}
              onClick={() => setCurrentFilter(filter.name)}
              className={`px-3 py-1.5 text-xs capitalize rounded-md transition-colors duration-200 border ${
                currentFilter === filter.name
                  ? 'bg-slate-900 text-slate-50 font-semibold border-transparent'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {filter.name}
            </button>
          ))}
        </div>
      </div>

      {isModalOpen && <FolderSelectModal onSave={handleSave} onCancel={() => setIsModalOpen(false)} initialCollections={initialCollections}/>}
    </div>
  );
};