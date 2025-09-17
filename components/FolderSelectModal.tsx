import React, { useState } from 'react';

interface FolderSelectModalProps {
  onSave: (collectionName: string) => void;
  onCancel: () => void;
  initialCollections: string[];
}

export const FolderSelectModal: React.FC<FolderSelectModalProps> = ({ onSave, onCancel, initialCollections }) => {
  const [collections, setCollections] = useState<string[]>(initialCollections);
  const [selected, setSelected] = useState<string>(initialCollections[0] || '');
  const [newCollection, setNewCollection] = useState('');
  const [showNewInput, setShowNewInput] = useState(initialCollections.length === 0);

  const handleSave = () => {
    if (showNewInput) {
      if (newCollection.trim()) {
        onSave(newCollection.trim());
      }
    } else {
      if (selected) {
        onSave(selected);
      }
    }
  };

  const handleCreateNewToggle = () => {
    setShowNewInput(true);
    setSelected('');
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4">Save to Lookbook</h2>
        <div className="space-y-4">
            {!showNewInput && collections.length > 0 && (
                <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">Select a lookbook</label>
                    <select
                        value={selected}
                        onChange={(e) => setSelected(e.target.value)}
                        className="w-full bg-transparent border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
                    >
                        {collections.map(name => <option key={name} value={name}>{name}</option>)}
                    </select>
                </div>
            )}

            {showNewInput ? (
                <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">Create new lookbook</label>
                    <input
                        type="text"
                        value={newCollection}
                        onChange={(e) => setNewCollection(e.target.value)}
                        placeholder="e.g. 'Summer Collection'"
                        className="w-full bg-transparent border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-slate-400 focus:border-slate-400"
                        autoFocus
                    />
                </div>
            ) : (
                <button onClick={handleCreateNewToggle} className="text-sm text-slate-700 hover:underline">
                    + Create a new lookbook
                </button>
            )}
        </div>
        <div className="flex justify-end space-x-3 mt-6">
            <button onClick={onCancel} className="px-4 py-2 text-sm font-medium rounded-lg text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors">
                Cancel
            </button>
            <button
                onClick={handleSave}
                disabled={showNewInput ? !newCollection.trim() : !selected}
                className="px-5 py-2 text-sm font-semibold rounded-lg bg-slate-900 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 transition-all"
            >
                Save
            </button>
        </div>
      </div>
    </div>
  );
};