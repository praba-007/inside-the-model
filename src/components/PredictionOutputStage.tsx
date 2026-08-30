import React from 'react';
import { PredictionCandidate } from '../types';
import { Play, Pause, StepForward, RotateCcw, Sliders } from 'lucide-react';

interface PredictionOutputStageProps {
  predictions: PredictionCandidate[];
  generatedText: string;
  isGenerating: boolean;
  temperature: number;
  onTemperatureChange: (temp: number) => void;
  onGenerateNext: () => void;
  onToggleAutoGenerate: () => void;
  onResetOutput: () => void;
}

export const PredictionOutputStage: React.FC<PredictionOutputStageProps> = ({
  predictions,
  generatedText,
  isGenerating,
  temperature,
  onTemperatureChange,
  onGenerateNext,
  onToggleAutoGenerate,
  onResetOutput,
}) => {
  const topPredictions = predictions.slice(0, 6);

  return (
    <section 
      id="prediction-output-stage" 
      className="border border-[#cbc3da] rounded-[48px] p-6 md:p-12 lg:p-16 overflow-hidden relative bg-[#F7F5F0]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 relative z-10">
        {/* Left Column: Prediction Probabilities */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-label-sm text-[#5400d6] uppercase tracking-widest">
                05 // Prediction
              </h2>
              <div className="flex items-center gap-2 text-xs font-mono bg-white/70 px-3 py-1 rounded-full border border-[#cbc3da]">
                <Sliders className="w-3.5 h-3.5 text-[#5400d6]" />
                <span>Temp: {temperature.toFixed(2)}</span>
              </div>
            </div>

            <h3 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-6 font-normal tracking-tight">
              Navigating probabilities.
            </h3>

            {/* Temperature Slider */}
            <div className="mb-6 p-4 rounded-2xl bg-white/60 border border-[#cbc3da]/70 flex flex-col gap-2">
              <div className="flex justify-between text-xs font-mono text-on-surface-variant">
                <span>Sampling Temperature (T)</span>
                <span className="font-bold text-[#5400d6]">{temperature.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="2.0"
                step="0.05"
                value={temperature}
                onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
                className="w-full accent-[#5400d6] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-on-surface-variant/80 font-mono">
                <span>0.1 (Greedy / Deterministic)</span>
                <span>1.0 (Balanced)</span>
                <span>2.0 (High Entropy)</span>
              </div>
            </div>

            {/* Candidate List with live percentage bars */}
            <div className="space-y-4 font-mono text-sm" id="prediction-candidates">
              {topPredictions.length === 0 ? (
                <div className="py-8 text-center text-on-surface-variant italic text-xs">
                  Awaiting context embedding to compute next-token distribution...
                </div>
              ) : (
                topPredictions.map((cand, i) => {
                  const percent = (cand.prob * 100).toFixed(1);
                  const barWidth = `${Math.max(2, Math.min(100, cand.prob * 100))}%`;

                  return (
                    <div 
                      key={`candidate-${cand.word}-${i}`} 
                      className="flex items-center gap-3 md:gap-4 group p-2 rounded-xl hover:bg-white/60 transition-colors"
                    >
                      <div className="w-28 text-right font-medium text-on-surface truncate group-hover:text-[#5400d6] transition-colors">
                        "{cand.word}"
                      </div>
                      
                      <div className="flex-1 h-3 bg-[#ece5f5] rounded-full relative overflow-hidden">
                        <div
                          className="absolute top-0 left-0 h-full bg-[#5400d6] rounded-full transition-all duration-500 ease-out"
                          style={{ width: barWidth }}
                        />
                      </div>
                      
                      <div className="w-14 text-right font-bold text-on-surface text-xs">
                        {percent}%
                      </div>

                      {/* Small logit tag */}
                      <div className="hidden sm:block text-[10px] text-on-surface-variant/70 w-16 text-right">
                        l={cand.logit.toFixed(2)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#cbc3da]/50 text-xs font-mono text-on-surface-variant flex items-center justify-between">
            <span>Logit = (Z_last &middot; E_candidate) + biasWeight</span>
            <span className="text-[#5400d6]">Softmax Normalized</span>
          </div>
        </div>

        {/* Right Column: Output Generation & Autoregressive Controls */}
        <div className="flex flex-col justify-between">
          <div>
            <h2 className="font-label-sm text-[#5400d6] uppercase tracking-widest mb-3">
              06 // Output
            </h2>
            <h3 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-6 font-normal tracking-tight">
              The final generation.
            </h3>

            {/* Output Stream Box */}
            <div className="bg-[#f8f1ff] rounded-3xl p-6 md:p-8 border border-[#cbc3da] relative min-h-[220px] flex flex-col justify-between shadow-inner">
              {/* Status lights */}
              <div className="absolute top-6 right-6 flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-full ${isGenerating ? 'bg-[#B9E7B0] animate-pulse' : 'bg-[#B9E7B0]'}`} />
                <div className="w-2.5 h-2.5 rounded-full bg-[#B9E7B0]/40" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#B9E7B0]/20" />
              </div>

              <div className="font-body-md text-[#0B0B0F] leading-relaxed text-base md:text-lg pr-12">
                {generatedText ? (
                  <span>
                    {generatedText}
                    {isGenerating && (
                      <span className="w-2 h-5 bg-[#5400d6] inline-block ml-1 animate-pulse align-middle" />
                    )}
                  </span>
                ) : (
                  <span className="text-on-surface-variant italic">
                    Awaiting generation... Click "Generate Next" or "Auto Generate" below to autoregressively sample the sequence.
                  </span>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#cbc3da]/40 flex justify-between items-center text-xs font-mono text-on-surface-variant">
                <span>Tokens Generated: {generatedText ? generatedText.trim().split(/\s+/).length : 0}</span>
                <span>Mode: Autoregressive Trace</span>
              </div>
            </div>
          </div>

          {/* Autoregressive Action Bar */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={onGenerateNext}
              disabled={isGenerating}
              className="px-5 py-3 bg-white border border-[#cbc3da] hover:border-[#5400d6] text-on-surface font-label-sm text-xs uppercase tracking-wider rounded-full hover:bg-white transition-all flex items-center gap-2 shadow-sm disabled:opacity-50 active:scale-95"
              id="btn-generate-next"
            >
              <StepForward className="w-4 h-4 text-[#5400d6]" />
              <span>Step Next Token</span>
            </button>

            <button
              onClick={onToggleAutoGenerate}
              className={`px-6 py-3 font-label-sm text-xs uppercase tracking-wider rounded-full transition-all flex items-center gap-2 shadow-sm active:scale-95 ${
                isGenerating
                  ? 'bg-[#ba1a1a] text-white hover:bg-[#93000a]'
                  : 'bg-[#5400d6] text-white hover:bg-[#4300ab]'
              }`}
              id="btn-auto-generate"
            >
              {isGenerating ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Stream</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Auto Generate</span>
                </>
              )}
            </button>

            <button
              onClick={onResetOutput}
              className="p-3 rounded-full border border-[#cbc3da] text-on-surface-variant hover:text-on-surface hover:bg-white transition-colors flex items-center justify-center ml-auto"
              title="Clear generated output"
              id="btn-reset-output"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
