import React, { useState } from 'react';
import { AttentionData } from '../types';
import { Layers, Eye } from 'lucide-react';

interface AttentionStageProps {
  attention: AttentionData;
}

export const AttentionStage: React.FC<AttentionStageProps> = ({ attention }) => {
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [isCausal, setIsCausal] = useState<boolean>(false);

  const tokens = attention.tokens;
  const len = tokens.length;
  const displayTokens = tokens.slice(0, 12); // Keep matrix legible
  const dLen = displayTokens.length;

  return (
    <section 
      id="attention-stage" 
      className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center"
    >
      {/* Left Column: Heatmap Grid Container */}
      <div className="order-2 lg:order-1 border border-[#cbc3da] rounded-[40px] p-6 md:p-10 overflow-x-auto bg-[#F7F5F0] flex flex-col items-center justify-center min-h-[420px]">
        <div className="w-full flex justify-between items-center pb-4 mb-4 border-b border-[#cbc3da]/40">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#5400d6]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[#66636D]">
              Scaled Dot-Product Heatmap &middot; Softmax(QKᵀ / √8)
            </span>
          </div>

          <button
            onClick={() => setIsCausal(!isCausal)}
            className={`text-[11px] font-mono px-2.5 py-1 rounded-full border transition-colors ${
              isCausal
                ? 'bg-[#5400d6] text-white border-[#5400d6]'
                : 'bg-white text-on-surface border-[#cbc3da] hover:border-[#5400d6]'
            }`}
          >
            {isCausal ? 'Mode: Causal Mask' : 'Mode: Full Self-Attention'}
          </button>
        </div>

        {dLen === 0 ? (
          <div className="py-16 text-center text-on-surface-variant font-mono text-sm">
            Awaiting prompt tokens to compute attention matrix...
          </div>
        ) : (
          <div className="w-full overflow-x-auto flex flex-col items-center">
            <div 
              className="grid gap-1.5 p-2"
              style={{
                gridTemplateColumns: `auto repeat(${dLen}, minmax(36px, 48px))`,
              }}
            >
              {/* Top Row: Key Tokens */}
              <div className="w-16"></div>
              {displayTokens.map((t, j) => (
                <div
                  key={`col-header-${j}`}
                  className="text-center font-mono text-xs text-on-surface-variant h-14 flex items-end justify-center pb-1 font-semibold truncate"
                  title={`Key: "${t}"`}
                >
                  <span className="transform -rotate-45 origin-bottom-center inline-block truncate max-w-[40px]">
                    {t}
                  </span>
                </div>
              ))}

              {/* Matrix Rows: Query Tokens */}
              {displayTokens.map((tRow, i) => (
                <React.Fragment key={`row-${i}`}>
                  <div
                    className="text-right pr-3 font-mono text-xs text-on-surface-variant flex items-center justify-end font-semibold truncate max-w-[70px]"
                    title={`Query: "${tRow}"`}
                  >
                    {tRow}
                  </div>

                  {displayTokens.map((tCol, j) => {
                    // Check if masked under causal mode
                    const isMasked = isCausal && j > i;
                    const weight = isMasked
                      ? 0
                      : attention.weights[i]?.[j] ?? (1 / Math.max(1, dLen));

                    const isSelected =
                      selectedCell?.row === i && selectedCell?.col === j;

                    // Compute dynamic alpha: clamp for visual distinction
                    const alpha = isMasked ? 0.03 : Math.min(1, Math.max(0.08, weight * 1.5));
                    const bgColor = isMasked
                      ? 'rgba(203, 195, 218, 0.2)'
                      : `rgba(84, 0, 214, ${alpha.toFixed(3)})`;

                    return (
                      <button
                        key={`cell-${i}-${j}`}
                        onClick={() => setSelectedCell({ row: i, col: j })}
                        style={{ backgroundColor: bgColor }}
                        className={`aspect-square rounded-lg transition-all duration-200 flex items-center justify-center relative group cursor-pointer ${
                          isSelected
                            ? 'ring-2 ring-[#0B0B0F] scale-105 z-20 shadow'
                            : 'hover:ring-1 hover:ring-[#5400d6]'
                        }`}
                        title={`Attn("${tRow}" -> "${tCol}"): ${(weight * 100).toFixed(1)}%`}
                      >
                        <span
                          className={`text-[10px] font-mono font-bold transition-opacity ${
                            weight > 0.35 || isSelected
                              ? 'text-white'
                              : 'text-on-surface opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {(weight * 100).toFixed(0)}%
                        </span>
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Attention Cell Inspector Modal / Bar */}
        {selectedCell && (
          <div className="mt-4 w-full p-4 rounded-2xl bg-white border border-[#5400d6]/40 text-xs font-mono animate-fadeIn">
            <div className="flex justify-between items-center text-[#5400d6] font-bold pb-2 border-b border-[#cbc3da]/40">
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                QUERY: "{tokens[selectedCell.row]}" &rarr; KEY: "{tokens[selectedCell.col]}"
              </span>
              <span className="px-2 py-0.5 rounded bg-[#EDE5FF] text-[#5400d6]">
                Weight: {((attention.weights[selectedCell.row]?.[selectedCell.col] || 0) * 100).toFixed(2)}%
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 text-on-surface-variant">
              <div>
                <span className="block text-[10px] uppercase font-sans">Scaled Score (Sᵢⱼ)</span>
                <span className="text-on-surface font-semibold">
                  {(attention.rawScores[selectedCell.row]?.[selectedCell.col] || 0).toFixed(3)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-sans">Scale Divisor</span>
                <span className="text-on-surface font-semibold">&radic;dₖ = &radic;8 = 2.828</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-sans">Softmax Prob (αᵢⱼ)</span>
                <span className="text-[#5400d6] font-bold">
                  {(attention.weights[selectedCell.row]?.[selectedCell.col] || 0).toFixed(4)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase font-sans">Query Vector norm</span>
                <span className="text-on-surface font-semibold">
                  {attention.qMatrix[selectedCell.row] ? '1.00 (Unit)' : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Narrative */}
      <div className="order-1 lg:order-2 max-w-[520px]">
        <h2 className="font-label-sm text-[#5400d6] uppercase tracking-widest mb-3">
          04 // Attention
        </h2>
        <h3 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-5 font-normal tracking-tight">
          Focusing on what matters.
        </h3>
        <p className="font-body-md text-on-surface-variant text-base md:text-lg">
          Not all tokens are created equal. The attention mechanism weighs the importance of every token against every other token, determining which parts of the sequence dictate the meaning of the current context.
        </p>

        <div className="mt-8 space-y-3 font-mono text-xs text-on-surface-variant">
          <div className="p-3.5 rounded-2xl bg-white/70 border border-[#cbc3da]">
            <span className="text-[#5400d6] font-bold block mb-1">Scaled Dot-Product Equation:</span>
            <div className="text-on-surface font-semibold text-sm">
              Attention(Q, K, V) = softmax( (Q &middot; Kᵀ) / &radic;8 ) &middot; V
            </div>
          </div>
          <p className="text-xs leading-relaxed text-on-surface-variant">
            Each query vector <span className="text-on-surface font-semibold">qᵢ = eᵢ &middot; W_q</span> performs a dot product with all key vectors <span className="text-on-surface font-semibold">kⱼ = eⱼ &middot; W_k</span>, scaling by <span className="text-on-surface font-semibold">1/&radic;8</span> before softmax normalization.
          </p>
        </div>
      </div>
    </section>
  );
};
