export interface UploadedFile {
  name: string;
  type: string;
  size: number;
  base64: string;
  previewUrl: string;
}

export interface PromptOptions {
  style: string;
  lighting: string;
  background: string;
  gender: string;
  isKid: boolean;
  cameraAngle: string;
}

export interface InstagramPostOptions {
  postStyle: string;
  overlayStyle: string;
  cta: string;
  customText: string;
}

export type FilterType = string;

export interface Filter {
    name: FilterType;
    style: React.CSSProperties;
}

export interface SavedImage {
  src: string;
  filter: FilterType;
}

export type View = 'create' | 'review' | 'gallery' | 'postCreator';

export type Collections = Record<string, SavedImage[]>;

export type CreationMode = 'prompt' | 'reference';

export interface PromptGenerationParams {
  mode: 'prompt';
  clothingFiles: UploadedFile[];
  prompt: string;
}

export interface ReferenceGenerationParams {
  mode: 'reference';
  clothingFiles: UploadedFile[];
  referenceFile: UploadedFile;
  prompt: string;
}

export type GenerationParams = PromptGenerationParams | ReferenceGenerationParams;

// Params for the new post generator function
export interface PromptPostParams {
  mode: 'prompt';
  base64Image: string;
  mimeType: string;
  prompt: string;
}

export interface ReferencePostParams {
  mode: 'reference';
  base64Image: string;
  mimeType: string;
  referenceFile: UploadedFile;
}

export type PostGenerationParams = PromptPostParams | ReferencePostParams;