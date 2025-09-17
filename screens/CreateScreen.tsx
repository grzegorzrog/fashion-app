import React, { useState, useEffect, useCallback } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { PromptBuilder } from '../components/PromptBuilder';
import { Button } from '../components/Button';
import { Spinner } from '../components/Spinner';
import type { UploadedFile, PromptOptions, CreationMode, GenerationParams } from '../types';
import { FASHION_STYLES, LIGHTING_STYLES, BACKGROUNDS, GENDERS, CAMERA_ANGLES } from '../constants';

interface CreateScreenProps {
  onGenerate: (params: GenerationParams) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
}

export const CreateScreen: React.FC<CreateScreenProps> = ({ onGenerate, isLoading, error, setError }) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [promptOptions, setPromptOptions] = useState<PromptOptions>({
    style: FASHION_STYLES[0],
    lighting: LIGHTING_STYLES[0],
    background: BACKGROUNDS[0],
    gender: GENDERS[0],
    isKid: false,
    cameraAngle: CAMERA_ANGLES[0],
  });
  const [prompt, setPrompt] = useState('');
  const [creationMode, setCreationMode] = useState<CreationMode>('prompt');
  const [referenceFile, setReferenceFile] = useState<UploadedFile | null>(null);
  const [modifyReferencePrompt, setModifyReferencePrompt] = useState(false);

  useEffect(() => {
    // Revoke object URLs on cleanup
    return () => {
      uploadedFiles.forEach(file => URL.revokeObjectURL(file.previewUrl));
       if (referenceFile) {
        URL.revokeObjectURL(referenceFile.previewUrl);
      }
    };
  }, [uploadedFiles, referenceFile]);

  const generateInitialPrompt = useCallback(() => {
    const { style, lighting, background, gender, isKid, cameraAngle } = promptOptions;
    const modelDescription = isKid ? `a kid model (${gender.toLowerCase()})` : `an adult ${gender.toLowerCase()} model`;
    return `A photorealistic lookbook photo in a 9:16 aspect ratio. A ${modelDescription} is wearing the provided clothing.
- Camera Angle: ${cameraAngle}
- Fashion Style: ${style}
- Lighting: ${lighting}
- Background: ${background}
The image should be high-quality, suitable for a high-end fashion magazine. Do not add any text, watermarks, or captions.`;
  }, [promptOptions]);

  useEffect(() => {
    if (creationMode === 'prompt' || (creationMode === 'reference' && modifyReferencePrompt)) {
      setPrompt(generateInitialPrompt());
    }
  }, [promptOptions, creationMode, modifyReferencePrompt, generateInitialPrompt]);

  const handleFileAdd = (file: UploadedFile) => {
    setUploadedFiles(prev => [...prev, file]);
    setError(null);
  }

  const handleRemoveFile = (indexToRemove: number) => {
    const fileToRemove = uploadedFiles[indexToRemove];
    if (fileToRemove) {
      URL.revokeObjectURL(fileToRemove.previewUrl);
    }
    setUploadedFiles(prev => prev.filter((_, index) => index !== indexToRemove));
  };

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
    if (uploadedFiles.length === 0) {
      setError('Please upload at least one clothing image first.');
      return;
    }
    
    if (creationMode === 'prompt') {
       if (!prompt.trim()) {
        setError('Please provide a prompt.');
        return;
      }
        onGenerate({
            mode: 'prompt',
            clothingFiles: uploadedFiles,
            prompt: prompt,
        });
    } else { // reference mode
        if (!referenceFile) {
            setError('Please upload a reference image for the style.');
            return;
        }

        let referencePrompt = prompt;
        if (!modifyReferencePrompt) {
          referencePrompt = `Generate a photorealistic lookbook photo in a 9:16 aspect ratio. The model wearing the provided clothing should closely match the model from the reference image (including age, gender, ethnicity, etc.). The final image's style, mood, lighting, and composition should also match the reference image. Do not add any text, watermarks, or captions.`;
        } else {
           if (!prompt.trim()) {
              setError('Please provide a prompt.');
              return;
           }
        }

        onGenerate({
            mode: 'reference',
            clothingFiles: uploadedFiles,
            referenceFile: referenceFile,
            prompt: referencePrompt,
        });
    }
  };

  const SectionTitle: React.FC<{ step: number; title: string, subtitle: string }> = ({ step, title, subtitle }) => (
    <div>
        <h2 className="text-3xl font-bold tracking-tight">
            <span className="text-slate-900 mr-2">Step {step}:</span>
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
            <p className="mt-4 font-semibold text-lg text-slate-800">Generating your lookbook...</p>
            <p className="text-slate-600 text-sm mt-1">This may take a moment. Please wait.</p>
        </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col space-y-8">
        <SectionTitle step={1} title="Upload Clothing" subtitle="Select one or more photos of clothing items from your device." />
        
        {uploadedFiles.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {uploadedFiles.map((file, index) => (
              <div key={index} className="relative aspect-square rounded-lg overflow-hidden group shadow">
                <img src={file.previewUrl} alt={file.name} className="w-full h-full object-cover" />
                <button 
                  onClick={() => handleRemoveFile(index)}
                  className="absolute top-1 right-1 h-6 w-6 bg-black/60 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove image"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        <ImageUploader onFileAdd={handleFileAdd} />

        <SectionTitle step={2} title="Define the Look" subtitle="Choose how you want the AI to generate your lookbook images." />
        
        <div className="space-y-4">
            <ModeSelector />
            <div className="pt-2 space-y-6">
                {creationMode === 'reference' && (
                    <div className="bg-white border border-slate-200 p-6 rounded-xl space-y-4">
                        <div>
                        <label className="block text-sm font-semibold text-slate-800">Upload Style Reference</label>
                        <p className="text-slate-600 text-sm mt-1">Provide an image to guide the style, lighting, and overall mood.</p>
                        </div>
                        {referenceFile ? (
                        <div className="relative h-[100px] rounded-lg overflow-hidden group shadow w-full max-w-xs mx-auto">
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
                            <ImageUploader onFileAdd={handleReferenceFileAdd}/>
                          </>
                        )}
                        <div className="flex items-center pt-2">
                            <input
                              id="modify-prompt-checkbox"
                              type="checkbox"
                              checked={modifyReferencePrompt}
                              onChange={(e) => setModifyReferencePrompt(e.target.checked)}
                              className="w-4 h-4 text-slate-600 bg-slate-100 border-slate-300 rounded focus:ring-slate-500"
                            />
                            <label htmlFor="modify-prompt-checkbox" className="ml-3 text-sm font-semibold text-slate-800">
                              Customize style and prompt
                            </label>
                        </div>
                    </div>
                )}
                {(creationMode === 'prompt' || (creationMode === 'reference' && modifyReferencePrompt)) && (
                  <PromptBuilder
                      options={promptOptions}
                      onOptionChange={setPromptOptions}
                      prompt={prompt}
                      onPromptChange={setPrompt}
                  />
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
                {isLoading ? 'Generating...' : 'Generate Lookbook'}
            </Button>
        </div>
    </div>
  );
};