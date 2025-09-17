import React from 'react';

interface OptionSelectorProps {
  label: string;
  items: string[];
  selected: string;
  onSelect: (item: string) => void;
}

export const OptionSelector: React.FC<OptionSelectorProps> = ({ label, items, selected, onSelect }) => {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-800 mb-3">{label}</label>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item}
            onClick={() => onSelect(item)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors duration-200 border ${
              selected === item
                ? 'bg-slate-900 text-slate-50 font-semibold border-transparent'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};