import React from 'react';
import type { View } from '../types';

interface HeaderProps {
    onNavigate: (view: View) => void;
    currentView: View;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, currentView }) => {
  const NavButton: React.FC<{ view: View; children: React.ReactNode }> = ({ view, children }) => {
    const isActive = currentView === view;
    return (
      <button
        onClick={() => onNavigate(view)}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
          isActive
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:bg-white/50'
        }`}
      >
        {children}
      </button>
    );
  };
    
  return (
    <header className="bg-white/80 backdrop-blur-lg sticky top-0 z-50 border-b border-slate-200 h-[100px]">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 h-full">
        <div className="flex items-center justify-center h-full">
            <nav className="flex items-center space-x-2 bg-slate-100 p-1 rounded-lg">
                <NavButton view="create">Create</NavButton>
                <NavButton view="gallery">My Lookbooks</NavButton>
            </nav>
        </div>
      </div>
    </header>
  );
};