import React, { useState, useEffect, useCallback } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { PostPromptBuilder } from '../components/PostPromptBuilder';
import { Button } from '../components/Button';
import { Spinner } from '../components/Spinner';
import type { UploadedFile, SavedImage, InstagramPostOptions, CreationMode, PostGenerationParams } from '../types';
import { POST_STYLES, OVERLAY_STYLES, CTAS, getFilterStyle } from '../constants';

interface PostCreatorScreenProps {
  baseImage: SavedImage;
  onGenerate: (params: PostGenerationParams) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  onCancel: () => void;
}

export const PostCreatorScreen: React.FC<PostCreatorScreenProps> = ({ baseImage, onGenerate, isLoading, error, setError, onCancel }) => {
  const [promptOptions, setPromptOptions] = useState<InstagramPostOptions>({
    postStyle: POST_STYLES[0],
    overlayStyle: OVERLAY_STYLES[0],
    cta: CTAS[0],
    customText: ''
  });
  const [prompt, setPrompt] = useState('');
  const [creationMode, setCreationMode] = useState<CreationMode>('prompt');
  const [referenceFile, setReferenceFile] = useState<UploadedFile | null>(null);

  useEffect(() => {
    return () => {
      if (referenceFile) {
        URL.revokeObjectURL(referenceFile.previewUrl);
      }
    };
  }, [referenceFile]);

  const generatePostPrompt = useCallback(() => {
    const { postStyle, overlayStyle, cta, customText } = promptOptions;
    return `Create an Instagram post. Base image provided. Style: '${postStyle}'. ${customText ? `Text: "${customText}" with a '${overlayStyle}' style. ` : ''}${cta !== 'No CTA' ? `CTA: "${cta}". ` : ''}Output a high-quality, engaging image for a fashion brand.`;
  }, [promptOptions]);

  useEffect(() => {
    if (creationMode === 'prompt') {
      setPrompt(generatePostPrompt());
    }
  }, [promptOptions, creationMode, generatePostPrompt]);

  const handleReferenceFileAdd = (file: UploadedFile) => {
    if (referenceFile) {
        URL.revokeObjectURL(referenceFile.previewUrl);
    }
    setReferenceFile(file);
    setError(null);
  }

  const handleReferenceFileRemove = () => {
    if (referenceFile) {
        URL.revokeObjectURL(referenceFile.previewUrl);
    }
    setReferenceFile(null);
  }

  const handleGenerateClick = () => {
    if (creationMode === 'prompt') {
        if (!promptOptions.customText.trim() && promptOptions.cta === 'No CTA') {
            setError('Please provide some text or a call to action for the post.');
            return;
        }
        onGenerate({
            mode: 'prompt',
            base64Image: baseImage.src,
            mimeType: 'image/png',
            prompt: prompt,
        });
    } else { // reference mode
        if (!referenceFile) {
            setError('Please upload a reference image for the post style.');
            return;
        }
        onGenerate({
            mode: 'reference',
            base64Image: baseImage.src,
            mimeType: 'image/png',
            referenceFile: referenceFile,
        });
    }
  };

  const SectionTitle: React.FC<{ title: string, subtitle: string }> = ({ title, subtitle }) => (
    <div>
        <h2 className="text-3xl font-bold tracking-tight">
            {title}
        </h2>
        <p className="text-slate-600 mt-2">{subtitle}</p>
    </div>
  );

  const ModeSelector: React.FC = () => (
    <div className="flex bg-slate-100 p-1 rounded-lg w-full">
      <button
        onClick={() => setCreationMode('prompt')}
        className={`w-1/2 py-2.5 text-sm font-semibold rounded-md transition-colors duration-200 ${
          creationMode === 'prompt' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:bg-white/50'
        }`}
      >
        From Prompt
      </button>
      <button
        onClick={() => setCreationMode('reference')}
        className={`w-1/2 py-2.5 text-sm font-semibold rounded-md transition-colors duration-200 ${
          creationMode === 'reference' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:bg-white/50'
        }`}
      >
        From Reference Image
      </button>
    </div>
  );

  if (isLoading) {
    return (
        <div className="w-full min-h-[calc(100vh-200px)] flex flex-col items-center justify-center text-center">
            <Spinner />
            <p className="mt-4 font-semibold text-lg text-slate-800">Generating your post...</p>
            <p className="text-slate-600 text-sm mt-1">This may take a moment. The AI is getting creative.</p>
        </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col space-y-8">
      <button onClick={onCancel} className="flex items-center text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors self-start">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Gallery
      </button>
      
      <SectionTitle title="Create Instagram Post" subtitle="Transform your lookbook image into a ready-to-share social media post." />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
            <h3 className="font-semibold text-lg">Base Image</h3>
            <div className="aspect-[9/16] rounded-xl overflow-hidden shadow-lg">
                <img 
                    src={`data:image/png;base64,${baseImage.src}`} 
                    alt="Base lookbook"
                    className="w-full h-full object-cover"
                    style={getFilterStyle(baseImage.filter)}
                />
            </div>
        </div>

        <div className="space-y-6">
            <ModeSelector />
            {creationMode === 'prompt' ? (
                <PostPromptBuilder
                    options={promptOptions}
                    onOptionChange={setPromptOptions}
                />
            ) : (
                <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800">Upload Style Reference</label>
                      <p className="text-slate-600 text-sm mt-1">Upload a post to guide the style, layout, text treatment, and overall mood.</p>
                    </div>
                     {referenceFile ? (
                      <div className="relative aspect-[9/16] rounded-lg overflow-hidden group shadow w-full max-w-xs mx-auto">
                        <img src={referenceFile.previewUrl} alt={referenceFile.name} className="w-full h-full object-cover" />
                        <button 
                          onClick={handleReferenceFileRemove}
                          className="absolute top-1 right-1 h-6 w-6 bg-black/60 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Remove image"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <>
                        <ImageUploader onFileAdd={handleReferenceFileAdd} aspectRatioClass='aspect-[9/16]'/>
                      </>
                    )}
                </div>
            )}
        </div>
      </div>
        
      {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg flex items-start space-x-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <div>
                  <p className="font-bold">Error</p>
                  <p className="text-sm">{error}</p>
              </div>
          </div>
      )}

      <div className="pt-4">
          <Button onClick={handleGenerateClick} disabled={isLoading}>
              {isLoading ? 'Generating...' : 'Generate Post'}
          </Button>
      </div>
    </div>
  );
};