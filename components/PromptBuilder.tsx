import React from 'react';
import type { PromptOptions } from '../types';
import { OptionSelector } from './OptionSelector';
import { FASHION_STYLES, LIGHTING_STYLES, BACKGROUNDS, GENDERS, CAMERA_ANGLES } from '../constants';

interface PromptBuilderProps {
  options: PromptOptions;
  onOptionChange: (newOptions: PromptOptions) => void;
  prompt: string;
  onPromptChange: (newPrompt: string) => void;
}

export const PromptBuilder: React.FC<PromptBuilderProps> = ({ options, onOptionChange, prompt, onPromptChange }) => {
  const handleOptionSelect = <K extends keyof PromptOptions,>(key: K, value: PromptOptions[K]) => {
    onOptionChange({ ...options, [key]: value });
  };

  return (
    <div className="space-y-8 bg-white border border-slate-200 p-6 rounded-xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <OptionSelector
          label="Fashion Style"
          items={FASHION_STYLES}
          selected={options.style}
          onSelect={(value) => handleOptionSelect('style', value)}
        />
        <OptionSelector
          label="Lighting"
          items={LIGHTING_STYLES}
          selected={options.lighting}
          onSelect={(value) => handleOptionSelect('lighting', value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <OptionSelector
          label="Model Gender"
          items={GENDERS}
          selected={options.gender}
          onSelect={(value) => handleOptionSelect('gender', value)}
        />
        <div className="flex items-center pt-8">
            <input
              id="kid-model-checkbox"
              type="checkbox"
              checked={options.isKid}
              onChange={(e) => handleOptionSelect('isKid', e.target.checked)}
              className="w-4 h-4 text-slate-600 bg-slate-100 border-slate-300 rounded focus:ring-slate-500"
            />
            <label htmlFor="kid-model-checkbox" className="ml-3 text-sm font-semibold text-slate-800">
              Kid Model
            </label>
        </div>
      </div>

      <OptionSelector
        label="Background"
        items={BACKGROUNDS}
        selected={options.background}
        onSelect={(value) => handleOptionSelect('background', value)}
      />

      <OptionSelector
        label="Camera Angle / Shot"
        items={CAMERA_ANGLES}
        selected={options.cameraAngle}
        onSelect={(value) => handleOptionSelect('cameraAngle', value)}
      />

      <div>
        <label htmlFor="prompt" className="block text-sm font-semibold text-slate-800 mb-2">
          Final Prompt (Editable)
        </label>
        <textarea
          id="prompt"
          rows={5}
          className="w-full bg-white border border-slate-300 rounded-lg p-3 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:border-slate-400 transition-colors"
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
        />
      </div>
    </div>
  );
};