import React from 'react';
import type { InstagramPostOptions } from '../types';
import { OptionSelector } from './OptionSelector';
import { POST_STYLES, OVERLAY_STYLES, CTAS } from '../constants';

interface PostPromptBuilderProps {
  options: InstagramPostOptions;
  onOptionChange: (newOptions: InstagramPostOptions) => void;
}

export const PostPromptBuilder: React.FC<PostPromptBuilderProps> = ({ options, onOptionChange }) => {
  const handleOptionSelect = <K extends keyof InstagramPostOptions,>(key: K, value: InstagramPostOptions[K]) => {
    onOptionChange({ ...options, [key]: value });
  };

  return (
    <div className="space-y-8 bg-white border border-slate-200 p-6 rounded-xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <OptionSelector
          label="Post Style"
          items={POST_STYLES}
          selected={options.postStyle}
          onSelect={(value) => handleOptionSelect('postStyle', value)}
        />
        <OptionSelector
          label="Text Overlay Style"
          items={OVERLAY_STYLES}
          selected={options.overlayStyle}
          onSelect={(value) => handleOptionSelect('overlayStyle', value)}
        />
      </div>
       <OptionSelector
          label="Call to Action"
          items={CTAS}
          selected={options.cta}
          onSelect={(value) => handleOptionSelect('cta', value)}
        />

      <div>
        <label htmlFor="customText" className="block text-sm font-semibold text-slate-800 mb-2">
          Text to Overlay
        </label>
        <textarea
          id="customText"
          rows={3}
          className="w-full bg-white border border-slate-300 rounded-lg p-3 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:border-slate-400 transition-colors"
          value={options.customText}
          onChange={(e) => handleOptionSelect('customText', e.target.value)}
          placeholder="e.g., 'New Spring Collection Available Now'"
        />
      </div>
    </div>
  );
};