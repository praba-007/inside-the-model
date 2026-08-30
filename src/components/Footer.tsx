import React from 'react';
import { Sparkles, Code, BookOpen, Layers } from 'lucide-react';

interface FooterProps {
  onScrollTo: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onScrollTo }) => {
  return (
    <footer className="w-full border-t border-[#cbc3da]/60 bg-[#F7F5F0] pt-16 pb-20 px-6 md:px-12 lg:px-24">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8 pb-12 border-b border-[#cbc3da]/40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#5400d6] flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-label-sm uppercase tracking-widest text-[#0B0B0F] font-bold text-sm block">
              Inside The Model
            </span>
            <span className="text-xs text-on-surface-variant font-mono">
              Deterministic Visual Transformer Engine
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs font-mono uppercase tracking-wider text-on-surface-variant">
          <button onClick={() => onScrollTo('hero-prompt')} className="hover:text-[#5400d6] transition-colors">
            01 // Prompt
          </button>
          <button onClick={() => onScrollTo('tokenization-stage')} className="hover:text-[#5400d6] transition-colors">
            02 // Tokens
          </button>
          <button onClick={() => onScrollTo('context-stage')} className="hover:text-[#5400d6] transition-colors">
            03 // Context
          </button>
          <button onClick={() => onScrollTo('attention-stage')} className="hover:text-[#5400d6] transition-colors">
            04 // Attention
          </button>
          <button onClick={() => onScrollTo('prediction-output-stage')} className="hover:text-[#5400d6] transition-colors">
            05-06 // Generation
          </button>
          <button onClick={() => onScrollTo('learning-section')} className="hover:text-[#5400d6] transition-colors">
            Learning Loop
          </button>
        </div>
      </div>

      {/* Transparent Educational Disclosure Notice */}
      <div className="max-w-[1400px] mx-auto pt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-mono text-on-surface-variant/80">
        <div className="flex items-start gap-2 max-w-2xl">
          <BookOpen className="w-4 h-4 text-[#5400d6] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-on-surface">Educational Simulation Notice:</strong> This interactive visualizer runs a real, deterministic educational simulation of transformer algorithms (mulberry32 seeded token embeddings, scaled dot-product attention matrices, and gradient descent updates) — not a multi-billion parameter LLM inference trace.
          </p>
        </div>

        <div className="text-[11px] text-on-surface-variant flex items-center gap-3">
          <span>&copy; {new Date().getFullYear()} Inside The Model</span>
          <span>&middot;</span>
          <span>Editorial Mono Design</span>
        </div>
      </div>
    </footer>
  );
};
