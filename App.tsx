import React, { useState } from 'react';
import { Header } from './components/Header';
import { CreateScreen } from './screens/CreateScreen';
import { ReviewScreen } from './screens/ReviewScreen';
import { GalleryScreen } from './screens/GalleryScreen';
import { PostCreatorScreen } from './screens/PostCreatorScreen';
import type { Collections, View, SavedImage, GenerationParams, PostGenerationParams } from './types';
import { generateLookbookImages, generateInstagramPost } from './services/geminiService';
import { useLocalStorage } from './hooks/useLocalStorage';

const App: React.FC = () => {
  const [view, setView] = useState<View>('create');
  const [imagesToReview, setImagesToReview] = useState<string[]>([]);
  const [collections, setCollections] = useLocalStorage<Collections>('lookbookCollections', { 'My Favorites': [] });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageForPost, setImageForPost] = useState<SavedImage | null>(null);


  const handleGenerate = async (params: GenerationParams) => {
    setIsLoading(true);
    setError(null);
    setImagesToReview([]);

    try {
      let images: string[];
      if (params.mode === 'prompt') {
        images = await generateLookbookImages({
          mode: 'prompt',
          clothingFiles: params.clothingFiles,
          prompt: params.prompt,
        });
      } else { // reference mode
        images = await generateLookbookImages({
          mode: 'reference',
          clothingFiles: params.clothingFiles,
          referenceFile: params.referenceFile,
          prompt: params.prompt,
        });
      }

      setImagesToReview(images);
      setView('review');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setView('create'); // Stay on create screen if there's an error
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePost = async (params: PostGenerationParams) => {
    setIsLoading(true);
    setError(null);
    setImagesToReview([]);

    try {
        const postPairs = await generateInstagramPost(params);
        const allImages = postPairs.flatMap(pair => [pair.post, pair.story]);
        setImagesToReview(allImages); 
        setView('review');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setView('postCreator'); // Go back to creator on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewComplete = () => {
    setImagesToReview([]);
    setView('gallery'); // Go to gallery after reviewing
  };

  const handleSaveImage = (image: SavedImage, collectionName: string) => {
    setCollections(prev => {
      const newCollections = { ...prev };
      if (!newCollections[collectionName]) {
        newCollections[collectionName] = [];
      }
      newCollections[collectionName].push(image);
      return newCollections;
    });
  };

  const handleCreatePostRequest = (image: SavedImage) => {
    setImageForPost(image);
    setView('postCreator');
  };

  const renderView = () => {
    switch (view) {
      case 'review':
        return (
          <ReviewScreen
            images={imagesToReview}
            onReviewComplete={handleReviewComplete}
            onSaveImage={handleSaveImage}
            initialCollections={Object.keys(collections)}
          />
        );
      case 'gallery':
        return <GalleryScreen collections={collections} onCreatePost={handleCreatePostRequest} />;
      case 'postCreator':
        if (!imageForPost) {
          setView('gallery');
          return null;
        }
        return (
            <PostCreatorScreen
                baseImage={imageForPost}
                onGenerate={handleGeneratePost}
                isLoading={isLoading}
                error={error}
                setError={setError}
                onCancel={() => setView('gallery')}
            />
        );
      case 'create':
      default:
        return <CreateScreen onGenerate={handleGenerate} isLoading={isLoading} error={error} setError={setError} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header onNavigate={setView} currentView={view} />
      <main className="container mx-auto p-4 sm:p-6 md:p-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;