import React, { useState } from 'react';
import { generateSeededVector } from '../engine/prng';
import { cosineSimilarity, dotProduct } from '../engine/embeddings';
import { Sparkles, Sliders, Database, ArrowRight } from 'lucide-react';

interface ExperimentStageProps {
  biasWeights: Record<string, number>;
  onUpdateBias: (word: string, delta: number) => void;
  vocabSize: number;
}

export const ExperimentStage: React.FC<ExperimentStageProps> = ({
  biasWeights,
  onUpdateBias,
  vocabSize,
}) => {
  const [wordA, setWordA] = useState<string>('sky');
  const [wordB, setWordB] = useState<string>('blue');

  const vecA = generateSeededVector(wordA.toLowerCase().trim() || 'sky', 8);
  const vecB = generateSeededVector(wordB.toLowerCase().trim() || 'blue', 8);
  const cosSim = cosineSimilarity(vecA, vecB);
  const dot = dotProduct(vecA, vecB);

  return (
    <section id="experiment-section" className="relative max-w-[1400px] mx-auto">
      <div className="text-center max-w-[580px] mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE5FF] text-[#5400d6] text-xs font-semibold uppercase tracking-wider mb-4">
          <Sliders className="w-3.5 h-3.5" />
          <span>Interactive Playground</span>
        </div>
        <h2 className="font-headline-lg text-4xl md:text-5xl text-on-surface mb-5 font-normal tracking-tight">
          Model Mechanics & Vector Lab
        </h2>
        <p className="font-body-md text-on-surface-variant text-base md:text-lg">
          Directly inspect and test the exact underlying mathematical primitives: seeded high-dimensional vectors, semantic cosine similarities, and trainable bias offsets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left Column: Vector Cosine Similarity Workbench */}
        <div className="bg-[#F7F5F0] rounded-[36px] p-6 md:p-10 border border-[#cbc3da] flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-[#cbc3da]/40">
              <span className="text-xs font-mono uppercase tracking-widest text-[#66636D] flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#5400d6]" />
                Vector Embedding Probe
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#EDE5FF] text-[#5400d6]">
                Dimension D = 8
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-xs font-mono text-on-surface-variant mb-1.5">
                  Input Token A
                </label>
                <input
                  type="text"
                  value={wordA}
                  onChange={(e) => setWordA(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#cbc3da] font-mono text-sm text-on-surface focus:outline-none focus:border-[#5400d6]"
                  placeholder="e.g. sky"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-on-surface-variant mb-1.5">
                  Input Token B
                </label>
                <input
                  type="text"
                  value={wordB}
                  onChange={(e) => setWordB(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#cbc3da] font-mono text-sm text-on-surface focus:outline-none focus:border-[#5400d6]"
                  placeholder="e.g. blue"
                />
              </div>
            </div>

            {/* Vector Previews */}
            <div className="space-y-3 font-mono text-xs mb-6">
              <div className="p-3 bg-white/70 rounded-xl border border-[#cbc3da]/50">
                <span className="text-[#5400d6] font-semibold block mb-1">
                  e("{wordA || 'sky'}"):
                </span>
                <span className="text-on-surface text-[11px] break-all">
                  [{vecA.map((v) => v.toFixed(3)).join(', ')}]
                </span>
              </div>
              <div className="p-3 bg-white/70 rounded-xl border border-[#cbc3da]/50">
                <span className="text-[#5400d6] font-semibold block mb-1">
                  e("{wordB || 'blue'}"):
                </span>
                <span className="text-on-surface text-[11px] break-all">
                  [{vecB.map((v) => v.toFixed(3)).join(', ')}]
                </span>
              </div>
            </div>
          </div>

          {/* Results Bar */}
          <div className="p-4 rounded-2xl bg-[#EDE5FF]/60 border border-[#5400d6]/20 font-mono text-xs flex items-center justify-between">
            <div>
              <span className="text-on-surface-variant block text-[10px] uppercase font-sans">
                Cosine Similarity
              </span>
              <span className="text-[#5400d6] font-bold text-lg">
                {cosSim.toFixed(4)}
              </span>
            </div>
            <div className="text-right">
              <span className="text-on-surface-variant block text-[10px] uppercase font-sans">
                Unit Dot Product
              </span>
              <span className="text-on-surface font-semibold text-lg">
                {dot.toFixed(4)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Learned Bias Weight Table */}
        <div className="bg-[#F7F5F0] rounded-[36px] p-6 md:p-10 border border-[#cbc3da] flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#cbc3da]/40">
              <span className="text-xs font-mono uppercase tracking-widest text-[#66636D] flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-[#5400d6]" />
                Trainable Candidate Biases
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#f8f1ff] text-on-surface-variant">
                Live Cascade
              </span>
            </div>

            <p className="text-xs text-on-surface-variant mb-4 font-mono">
              Adjust bias offsets directly to observe how logit shifts alter next-token probability distributions in Stage 05:
            </p>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 font-mono text-xs">
              {['scattering', 'reflection', 'absorption', 'physics', 'light', 'atmosphere', 'blue'].map(
                (word) => {
                  const currentBias = biasWeights[word] || 0;
                  return (
                    <div
                      key={`bias-control-${word}`}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/70 border border-[#cbc3da]/50"
                    >
                      <span className="font-semibold text-on-surface">"{word}"</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onUpdateBias(word, -0.25)}
                          className="w-6 h-6 rounded bg-[#ece5f5] hover:bg-[#cbc3da] flex items-center justify-center font-bold text-on-surface"
                        >
                          -
                        </button>
                        <span className="w-16 text-center font-bold text-[#5400d6]">
                          {currentBias >= 0 ? `+${currentBias.toFixed(2)}` : currentBias.toFixed(2)}
                        </span>
                        <button
                          onClick={() => onUpdateBias(word, +0.25)}
                          className="w-6 h-6 rounded bg-[#EDE5FF] hover:bg-[#5400d6] hover:text-white flex items-center justify-center font-bold text-[#5400d6]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#cbc3da]/40 text-xs font-mono text-on-surface-variant flex items-center justify-between">
            <span>Vocabulary Registry: {vocabSize} entries</span>
            <span className="text-[#5400d6] flex items-center gap-1 font-sans font-semibold">
              Live Gradient Updates <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
