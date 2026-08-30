import React from 'react';
import { LossPoint } from '../types';
import { Play, Pause, RotateCcw, TrendingDown, Zap, ChevronRight } from 'lucide-react';

interface TrainingStageProps {
  epoch: number;
  batch: number;
  isTraining: boolean;
  learningRate: number;
  onLearningRateChange: (lr: number) => void;
  onToggleTraining: () => void;
  onStepBatch: () => void;
  onResetTraining: () => void;
  lossHistory: LossPoint[];
  currentTrainLoss: number;
  currentValLoss: number;
  biasWeightsCount: number;
}

export const TrainingStage: React.FC<TrainingStageProps> = ({
  epoch,
  batch,
  isTraining,
  learningRate,
  onLearningRateChange,
  onToggleTraining,
  onStepBatch,
  onResetTraining,
  lossHistory,
  currentTrainLoss,
  currentValLoss,
  biasWeightsCount,
}) => {
  // SVG Circular Ring Math
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const batchProgress = (batch % 100) / 100;
  const strokeDashoffset = circumference - circumference * batchProgress;

  // Generate SVG path for Loss Curve
  const generatePath = (data: number[]) => {
    if (data.length < 2) return '';
    const maxPoints = Math.max(50, data.length);
    const maxLoss = 3.5;

    let d = `M 0 ${(1 - Math.min(maxLoss, data[0]) / maxLoss) * 100}`;
    for (let i = 1; i < data.length; i++) {
      const x = (i / (data.length - 1)) * 100;
      const y = (1 - Math.min(maxLoss, data[i]) / maxLoss) * 100;
      d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
    }
    return d;
  };

  const trainLosses = lossHistory.map((p) => p.trainLoss);
  const valLosses = lossHistory.map((p) => p.valLoss);

  const trainPathD = generatePath(trainLosses);
  const valPathD = generatePath(valLosses);

  return (
    <section id="learning-section" className="relative max-w-[1400px] mx-auto">
      <div className="text-center max-w-[580px] mx-auto mb-16 md:mb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE5FF] text-[#5400d6] text-xs font-semibold uppercase tracking-wider mb-4">
          <Zap className="w-3.5 h-3.5" />
          <span>Gradient Descent Engine</span>
        </div>
        <h2 className="font-headline-lg text-4xl md:text-5xl text-on-surface mb-5 font-normal tracking-tight">
          How AI Learns
        </h2>
        <p className="font-body-md text-on-surface-variant text-base md:text-lg">
          Before a model can generate, it must be trained. Thousands of training examples are processed in loops, continuously adjusting internal weights via gradient descent to minimize cross-entropy loss.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Training Loop Visualizer */}
        <div className="lg:col-span-5 bg-[#F7F5F0] rounded-[36px] p-6 md:p-10 border border-[#cbc3da] flex flex-col items-center justify-between relative overflow-hidden shadow-sm">
          <div className="w-full flex justify-between items-center text-xs font-mono text-on-surface-variant pb-2 border-b border-[#cbc3da]/40">
            <span>EPOCH PROGRESS</span>
            <span className="text-[#5400d6] font-semibold">LR: {learningRate.toFixed(2)}</span>
          </div>

          <div className="relative z-10 w-full aspect-square max-w-[260px] md:max-w-[290px] flex items-center justify-center my-6">
            {/* Circular Progress SVG */}
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="text-[#cbc3da]/40"
              />
              <circle
                id="training-ring"
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-[#5400d6] transition-all duration-75"
              />
            </svg>

            {/* Inner Ring Metric Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-label-sm text-[#5400d6] uppercase tracking-widest text-xs mb-1">
                Epoch
              </span>
              <span className="font-headline-lg text-4xl md:text-5xl text-on-surface font-normal" id="epoch-counter">
                {epoch}
              </span>
              <span className="font-mono text-xs text-on-surface-variant mt-2" id="batch-counter">
                Batch {batch}/100
              </span>
              <span className="text-[10px] font-mono text-on-surface-variant/75 mt-0.5">
                {biasWeightsCount} Learned Biases
              </span>
            </div>
          </div>

          {/* Controls & Learning Rate */}
          <div className="w-full space-y-4">
            <div className="p-3 rounded-2xl bg-white/70 border border-[#cbc3da]/60 text-xs font-mono">
              <div className="flex justify-between mb-1">
                <span>Learning Rate (&eta;)</span>
                <span className="text-[#5400d6] font-bold">{learningRate.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.80"
                step="0.05"
                value={learningRate}
                onChange={(e) => onLearningRateChange(parseFloat(e.target.value))}
                className="w-full accent-[#5400d6] cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={onToggleTraining}
                className={`flex-1 font-label-sm text-xs uppercase tracking-wider py-3.5 px-6 rounded-full transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 ${
                  isTraining
                    ? 'bg-[#ba1a1a] text-white hover:bg-[#93000a]'
                    : 'bg-[#5400d6] text-white hover:bg-[#4300ab]'
                }`}
                id="btn-start-training"
              >
                {isTraining ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause Training</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Start Training</span>
                  </>
                )}
              </button>

              <button
                onClick={onStepBatch}
                disabled={isTraining}
                title="Single Batch Gradient Step"
                className="px-3.5 py-3.5 bg-white border border-[#cbc3da] text-on-surface hover:border-[#5400d6] rounded-full flex items-center justify-center transition-colors shadow-sm disabled:opacity-50"
                id="btn-step-batch"
              >
                <ChevronRight className="w-4 h-4 text-[#5400d6]" />
              </button>

              <button
                onClick={onResetTraining}
                title="Reset Weights and Loss History"
                className="w-12 h-12 bg-white border border-[#cbc3da] text-on-surface-variant hover:text-on-surface hover:border-[#5400d6] rounded-full flex items-center justify-center transition-colors shadow-sm"
                id="btn-reset-training"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Real-time Loss Curve */}
        <div className="lg:col-span-7 bg-[#F7F5F0] rounded-[36px] p-6 md:p-10 border border-[#cbc3da] flex flex-col justify-between relative shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-6">
            <div>
              <h4 className="font-label-sm text-on-surface-variant uppercase tracking-widest text-xs mb-2">
                Real-Time Loss Curve &middot; Cross-Entropy
              </h4>
              <div className="font-headline-lg text-3xl md:text-5xl text-on-surface flex items-baseline gap-3">
                <span id="current-loss">{currentTrainLoss.toFixed(3)}</span>
                <span className="font-mono text-xs text-[#208a3c] bg-[#B9E7B0]/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span>Val: {currentValLoss.toFixed(3)}</span>
                </span>
              </div>
            </div>

            <div className="flex gap-4 text-xs font-mono text-on-surface-variant bg-white/70 px-4 py-2 rounded-2xl border border-[#cbc3da]/60">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#5400d6]" />
                <span>Training Loss</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ffb596]" />
                <span>Validation Loss</span>
              </div>
            </div>
          </div>

          {/* SVG Loss Graph */}
          <div className="flex-1 min-h-[260px] md:min-h-[300px] relative w-full h-full bg-white/60 rounded-2xl p-4 border border-[#cbc3da]/60">
            <svg
              className="w-full h-full"
              id="loss-chart"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {/* Grid Lines */}
              <g className="text-[#cbc3da]/50" stroke="currentColor" strokeWidth="0.8">
                <line x1="0" x2="100" y1="20" y2="20" strokeDasharray="3,3" />
                <line x1="0" x2="100" y1="50" y2="50" strokeDasharray="3,3" />
                <line x1="0" x2="100" y1="80" y2="80" strokeDasharray="3,3" />
              </g>

              {/* Training Loss Path */}
              <path
                id="path-train-loss"
                d={trainPathD}
                fill="none"
                stroke="#5400d6"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
                className="transition-all duration-100"
              />

              {/* Validation Loss Path */}
              <path
                id="path-val-loss"
                d={valPathD}
                fill="none"
                stroke="#ffb596"
                strokeWidth="2"
                strokeDasharray="2,2"
                vectorEffect="non-scaling-stroke"
                className="transition-all duration-100"
              />
            </svg>

            {/* Y-Axis Labels */}
            <div className="absolute left-2 top-2 text-[9px] font-mono text-on-surface-variant">3.5</div>
            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-[9px] font-mono text-on-surface-variant">1.75</div>
            <div className="absolute left-2 bottom-2 text-[9px] font-mono text-on-surface-variant">0.0</div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#cbc3da]/40 text-xs font-mono text-on-surface-variant flex flex-col sm:flex-row justify-between gap-2">
            <span>Update Rule: &Delta;bias = &eta; &middot; (1_{'{target}'} - P(w))</span>
            <span className="text-[#5400d6] font-medium">
              Training actively updates Stage 05 prediction probabilities!
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
