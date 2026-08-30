import React, { useState } from 'react';
import { TokenItem } from '../types';
import { Info } from 'lucide-react';

interface TokenizationStageProps {
  tokens: TokenItem[];
  charCount: number;
  vocabSize: number;
}

export const TokenizationStage: React.FC<TokenizationStageProps> = ({
  tokens,
  charCount,
  vocabSize,
}) => {
  const [selectedToken, setSelectedToken] = useState<TokenItem | null>(null);

  return (
    <section 
      id="tokenization-stage" 
      className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center"
    >
      {/* Left Column: Visual Tokens Display */}
      <div className="order-2 lg:order-1 border border-[#cbc3da] rounded-[40px] p-6 md:p-10 relative overflow-hidden min-h-[380px] flex flex-col justify-between bg-[#F7F5F0]">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#cbc3da]/40">
          <span className="text-xs font-mono uppercase tracking-widest text-[#66636D]">
            Vocabulary Registry // ID Space
          </span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#EDE5FF] text-[#5400d6]">
            {tokens.length} Parsed Units
          </span>
        </div>

        <div className="w-full flex flex-wrap gap-2.5 items-center justify-start content-start py-4">
          {tokens.length === 0 ? (
            <div className="text-sm italic text-on-surface-variant py-12 text-center w-full">
              Enter a prompt above to see tokenization in real time.
            </div>
          ) : (
            tokens.map((token, i) => (
              <button
                key={`${token.text}-${i}`}
                onClick={() => setSelectedToken(selectedToken?.index === i ? null : token)}
                className={`group px-3.5 py-2 font-mono text-sm rounded-full border transition-all duration-200 flex items-center gap-2 ${
                  selectedToken?.index === i
                    ? 'bg-[#5400d6] text-white border-[#5400d6] shadow-sm'
                    : 'bg-[#f8f1ff] text-[#0B0B0F] border-[#cbc3da] hover:border-[#5400d6] hover:bg-white'
                }`}
                title={`Token #${token.id}: "${token.text}"`}
              >
                <span>{token.text}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    selectedToken?.index === i
                      ? 'bg-white/20 text-white'
                      : 'bg-[#EDE5FF] text-[#5400d6]'
                  }`}
                >
                  #{token.id}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Token Vector Inspector Drawer / Bottom Bar */}
        {selectedToken ? (
          <div className="mt-4 p-3.5 rounded-2xl bg-white border border-[#5400d6]/30 text-xs font-mono text-on-surface flex flex-col gap-1.5 animate-fadeIn">
            <div className="flex items-center justify-between text-[#5400d6] font-semibold">
              <span>TOKEN ID #{selectedToken.id} &middot; "{selectedToken.text}"</span>
              <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-[#EDE5FF]">
                Category: {selectedToken.category}
              </span>
            </div>
            <div className="text-[11px] text-on-surface-variant flex items-center gap-1 flex-wrap">
              <span>Seeded 8-Dim Embedding:</span>
              <span className="text-[#0B0B0F] font-bold">
                [{selectedToken.embedding.map(v => v.toFixed(2)).join(', ')}]
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-2 text-[11px] text-on-surface-variant/80 font-mono flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#5400d6]" />
            <span>Click any token to inspect its sequential ID & pseudo-embedding vector.</span>
          </div>
        )}
      </div>

      {/* Right Column: Narrative & Metrics */}
      <div className="order-1 lg:order-2 max-w-[520px]">
        <h2 className="font-label-sm text-[#5400d6] uppercase tracking-widest mb-3">
          02 // Tokenization
        </h2>
        <h3 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-5 font-normal tracking-tight">
          Breaking text into units.
        </h3>
        <p className="font-body-md text-on-surface-variant mb-8 text-base md:text-lg">
          The model doesn't read words; it reads tokens. Your prompt is sliced into structural pieces—sometimes whole words, sometimes syllables or characters—each assigned a unique mathematical identifier.
        </p>

        <div className="grid grid-cols-3 gap-6 border-t border-[#cbc3da] pt-6">
          <div className="flex flex-col">
            <span className="font-headline-lg text-3xl md:text-4xl text-on-surface" id="token-count">
              {tokens.length}
            </span>
            <span className="font-label-sm text-[11px] text-on-surface-variant uppercase mt-1">
              Tokens
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-lg text-3xl md:text-4xl text-on-surface" id="char-count">
              {charCount}
            </span>
            <span className="font-label-sm text-[11px] text-on-surface-variant uppercase mt-1">
              Characters
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-lg text-3xl md:text-4xl text-on-surface" id="vocab-count">
              {vocabSize}
            </span>
            <span className="font-label-sm text-[11px] text-on-surface-variant uppercase mt-1">
              Vocab Registry
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
