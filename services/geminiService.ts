import { GoogleGenAI, Modality } from "@google/genai";
import type { PostGenerationParams, UploadedFile } from "../types";

// Lazy initialization to prevent app crash on startup if ENV VAR is not set.
let ai: GoogleGenAI | null = null;

const getAiClient = (): GoogleGenAI => {
    if (!ai) {
        const apiKey = process.env.API_KEY;
        if (!apiKey) {
            // This error will now be thrown at runtime when the user tries to generate an image,
            // instead of during application startup.
            throw new Error("API_KEY environment variable is not set. Please configure it in your deployment environment.");
        }
        ai = new GoogleGenAI({ apiKey });
    }
    return ai;
};


interface PromptImageParams {
  mode: 'prompt';
  clothingFiles: UploadedFile[];
  prompt: string;
}

interface ReferenceImageParams {
  mode: 'reference';
  clothingFiles: UploadedFile[];
  referenceFile: UploadedFile;
  prompt: string;
}

type SingleImageParams = PromptImageParams | ReferenceImageParams;

const generateSingleImage = async (params: SingleImageParams): Promise<string> => {
  const aiClient = getAiClient();

  const clothingParts = params.clothingFiles.map(file => ({
    inlineData: { data: file.base64, mimeType: file.type }
  }));
  
  let parts: ({ text: string } | { inlineData: { data: string, mimeType: string }})[];
  
  if (params.mode === 'prompt') {
    parts = [
      ...clothingParts,
      { text: params.prompt },
    ];
  } else {
    const instructionText = `Generate a new lookbook photo based on the user's prompt. The model should wear the clothing from the first image(s). The last image provided is a style reference for the photo's mood, lighting, and composition. The final output must be a photorealistic image.

User Prompt: "${params.prompt}"`;
    
    parts = [
      ...clothingParts,
      { inlineData: { data: params.referenceFile.base64, mimeType: params.referenceFile.type } },
      { text: instructionText }
    ];
  }

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const imagePart = response.candidates?.[0]?.content?.parts.find(part => part.inlineData);

    if (!imagePart || !imagePart.inlineData) {
      console.warn("API response did not contain an image part. Full response:", response);
      throw new Error('Image generation failed. The AI might have refused the request.');
    }

    return imagePart.inlineData.data;

  } catch (error) {
    console.error("Error generating single image:", error);
    throw new Error(`Failed to generate image: ${error instanceof Error ? error.message : 'Unknown API error'}`);
  }
};

export const generateLookbookImages = async (params: SingleImageParams): Promise<string[]> => {
    // Generate 5 images to give user more choice
    const imagePromises = Array(5).fill(0).map(() => generateSingleImage(params));

    const results = await Promise.allSettled(imagePromises);

    const successfulImages = results
        .filter(result => result.status === 'fulfilled')
        .map(result => (result as PromiseFulfilledResult<string>).value);
    
    if (successfulImages.length === 0) {
        const firstError = results.find(result => result.status === 'rejected') as PromiseRejectedResult | undefined;
        throw new Error(firstError?.reason?.message || 'All image generation attempts failed.');
    }
    
    return successfulImages;
};

interface GeneratedPost {
  post: string; // 1:1
  story: string; // 9:16
}

const generateSinglePostImage = async (params: PostGenerationParams, aspectRatio: '1:1' | '9:16', variantText: string): Promise<string> => {
    const aiClient = getAiClient();
    let parts: ({ text: string } | { inlineData: { data: string, mimeType: string }})[];
    const aspectRatioText = aspectRatio === '1:1' ? 'a square 1:1 aspect ratio' : 'a 9:16 portrait aspect ratio';

    if (params.mode === 'prompt') {
        parts = [
            { inlineData: { data: params.base64Image, mimeType: params.mimeType } },
            { text: `${variantText} ${params.prompt} The final image must have ${aspectRatioText}.` },
        ];
    } else { // reference mode
        parts = [
            { inlineData: { data: params.base64Image, mimeType: params.mimeType } },
            { inlineData: { data: params.referenceFile.base64, mimeType: params.referenceFile.type } },
            { text: `${variantText} Generate an Instagram post with ${aspectRatioText}. The first image is the subject. The second image is a style reference for the layout, style, and text.` }
        ];
    }

    try {
        const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts.find(part => part.inlineData);

        if (!imagePart || !imagePart.inlineData) {
            console.warn("API response did not contain an image part. Full response:", response);
            throw new Error('Post generation failed. The AI might have refused the request.');
        }

        return imagePart.inlineData.data;

    } catch (error) {
        console.error(`Error generating post image (aspect ratio: ${aspectRatio}):`, error);
        throw new Error(`Failed to generate post image: ${error instanceof Error ? error.message : 'Unknown API error'}`);
    }
};

export const generateInstagramPost = async (params: PostGenerationParams): Promise<GeneratedPost[]> => {
    const variantCount = 3;
    const promises: Promise<GeneratedPost>[] = [];

    for (let i = 0; i < variantCount; i++) {
        const variantText = `(Variant ${i + 1}/${variantCount}) For this variant, try a slightly different creative direction.`;
        
        const promise = (async () => {
            const [post, story] = await Promise.all([
                generateSinglePostImage(params, '1:1', variantText),
                generateSinglePostImage(params, '9:16', variantText)
            ]);
            return { post, story };
        })();
        promises.push(promise);
    }

    const results = await Promise.allSettled(promises);
    
    const successfulPosts = results
        .filter(result => result.status === 'fulfilled')
        .map(result => (result as PromiseFulfilledResult<GeneratedPost>).value);
    
    if (successfulPosts.length === 0) {
        const firstError = results.find(result => result.status === 'rejected') as PromiseRejectedResult | undefined;
        throw new Error(firstError?.reason?.message || 'All Instagram post generation attempts failed.');
    }
    
    return successfulPosts;
};
