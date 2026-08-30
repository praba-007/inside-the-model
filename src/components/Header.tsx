import React from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface HeaderProps {
  onResetAll: () => void;
  onScrollTo: (id: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onResetAll, onScrollTo }) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-20 md:h-24 bg-[#F7F5F0]/85 backdrop-blur-md z-50 flex items-center justify-between px-6 md:px-12 border-b border-[#cbc3da]/40 transition-colors">
      <div 
        onClick={() => onScrollTo('hero-prompt')} 
        className="flex items-center gap-3 cursor-pointer group"
        id="nav-brand-logo"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5400d6] via-[#6D28FF] to-[#66D9FF] flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-label-sm uppercase tracking-widest text-[#0B0B0F] font-semibold text-sm">
          Inside The Model
        </span>
      </div>

      <nav className="hidden md:flex items-center gap-8">
        <button
          onClick={() => onScrollTo('journey-flow')}
          className="text-xs font-semibold uppercase tracking-widest text-[#66636D] hover:text-[#5400d6] transition-colors"
          id="nav-link-journey"
        >
          Journey
        </button>
        <button
          onClick={() => onScrollTo('learning-section')}
          className="text-xs font-semibold uppercase tracking-widest text-[#66636D] hover:text-[#5400d6] transition-colors"
          id="nav-link-learning"
        >
          Learning
        </button>
        <button
          onClick={() => onScrollTo('experiment-section')}
          className="text-xs font-semibold uppercase tracking-widest text-[#66636D] hover:text-[#5400d6] transition-colors"
          id="nav-link-experiment"
        >
          Experiment
        </button>
      </nav>

      <div className="flex items-center gap-3">
        <button
          onClick={onResetAll}
          title="Reset to default prompt and untrained weights"
          className="p-2.5 rounded-full border border-[#cbc3da] text-[#66636D] hover:text-[#0B0B0F] hover:bg-white/60 transition-colors flex items-center justify-center"
          id="btn-nav-reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => onScrollTo('journey-flow')}
          className="px-6 py-3 bg-[#5400d6] text-white font-label-sm text-xs uppercase tracking-wider rounded-full hover:bg-[#4300ab] transition-all shadow-sm hover:shadow active:scale-95"
          id="btn-nav-get-started"
        >
          Explore Journey
        </button>
      </div>
    </header>
  );
};
