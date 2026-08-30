import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { HeroPrompt } from './components/HeroPrompt';
import { TokenizationStage } from './components/TokenizationStage';
import { ContextGraphStage } from './components/ContextGraphStage';
import { AttentionStage } from './components/AttentionStage';
import { PredictionOutputStage } from './components/PredictionOutputStage';
import { TrainingStage } from './components/TrainingStage';
import { ExperimentStage } from './components/ExperimentStage';
import { Footer } from './components/Footer';

import {
  tokenizeText,
  globalTokenizer,
} from './engine/tokenizer';
import { computeAttention } from './engine/attention';
import { buildContextGraph } from './engine/contextGraph';
import { predictNextToken, sampleNextWord } from './engine/prediction';
import {
  trainBatchStep,
  resetBiasWeights,
} from './engine/training';
import { LossPoint } from './types';

export default function App() {
  // Global Model State
  const [prompt, setPrompt] = useState<string>("Why is the sky blue?");
  const [biasWeights, setBiasWeights] = useState<Record<string, number>>(() => ({
    scattering: 1.65,
    reflection: 0.25,
    absorption: -0.15,
    physics: -0.4,
    light: -0.7,
  }));
  const [temperature, setTemperature] = useState<number>(0.85);
  const [learningRate, setLearningRate] = useState<number>(0.25);

  // Autoregressive Generation State
  const [generatedText, setGeneratedText] = useState<string>(
    "The sky appears blue because of a phenomenon called Rayleigh scattering. As sunlight enters Earth's atmosphere, gases and particles scatter the short-wavelength blue light in all directions, making it visible to our eyes."
  );
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Training State
  const [epoch, setEpoch] = useState<number>(1);
  const [batch, setBatch] = useState<number>(0);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [lossHistory, setLossHistory] = useState<LossPoint[]>([
    { epoch: 1, batch: 0, trainLoss: 2.54, valLoss: 2.68 },
    { epoch: 1, batch: 20, trainLoss: 2.15, valLoss: 2.32 },
    { epoch: 1, batch: 40, trainLoss: 1.78, valLoss: 1.95 },
    { epoch: 1, batch: 60, trainLoss: 1.42, valLoss: 1.64 },
    { epoch: 1, batch: 80, trainLoss: 1.15, valLoss: 1.38 },
    { epoch: 1, batch: 100, trainLoss: 0.94, valLoss: 1.18 },
  ]);
  const [currentTrainLoss, setCurrentTrainLoss] = useState<number>(0.94);
  const [currentValLoss, setCurrentValLoss] = useState<number>(1.18);

  // Derived Pipeline Computations (Live calculation from user prompt)
  const tokens = tokenizeText(prompt, globalTokenizer, 8);
  const contextGraph = buildContextGraph(tokens);
  const attention = computeAttention(tokens, 8);
  const predictions = predictNextToken(tokens, attention, biasWeights, temperature, undefined, 8);
  const vocabSize = globalTokenizer.getVocabSize();

  // Handle Smooth Scroll to Section
  const handleScrollTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Reset Everything to Baseline
  const handleResetAll = () => {
    setIsTraining(false);
    setIsGenerating(false);
    setPrompt("Why is the sky blue?");
    const cleanWeights = resetBiasWeights();
    setBiasWeights(cleanWeights);
    setEpoch(1);
    setBatch(0);
    setTemperature(1.0);
    setCurrentTrainLoss(2.54);
    setCurrentValLoss(2.68);
    setLossHistory([{ epoch: 1, batch: 0, trainLoss: 2.54, valLoss: 2.68 }]);
    setGeneratedText("");
  };

  // Autoregressive Next-Token Step
  const handleGenerateNext = useCallback(() => {
    if (predictions.length === 0) return;
    const nextWord = sampleNextWord(predictions, temperature < 0.3);
    if (!nextWord) return;

    setGeneratedText((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${nextWord}` : nextWord;
    });

    // Optionally extend prompt sequence
    setPrompt((prev) => {
      const trimmed = prev.trim();
      return `${trimmed} ${nextWord}`;
    });
  }, [predictions, temperature]);

  // Toggle Continuous Autoregressive Stream
  const handleToggleAutoGenerate = () => {
    setIsGenerating((prev) => !prev);
  };

  // Autoregressive Generation Timer Effect
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isGenerating) {
      timer = setInterval(() => {
        handleGenerateNext();
      }, 350);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isGenerating, handleGenerateNext]);

  // Single Batch Step of Training Loop
  const handleStepBatch = () => {
    const nextBatch = (batch + 1) % 100;
    const nextEpoch = nextBatch === 0 ? epoch + 1 : epoch;

    const { updatedWeights, batchTrainLoss, batchValLoss } = trainBatchStep(
      biasWeights,
      nextBatch,
      4,
      learningRate
    );

    setBiasWeights(updatedWeights);
    setBatch(nextBatch);
    setEpoch(nextEpoch);
    setCurrentTrainLoss(batchTrainLoss);
    setCurrentValLoss(batchValLoss);

    setLossHistory((prev) => {
      const updated = [
        ...prev,
        {
          epoch: nextEpoch,
          batch: nextBatch,
          trainLoss: batchTrainLoss,
          valLoss: batchValLoss,
        },
      ];
      // Keep last 100 data points for smooth display
      return updated.slice(-100);
    });
  };

  // Toggle Continuous Training Loop
  const handleToggleTraining = () => {
    setIsTraining((prev) => !prev);
  };

  // Training Loop Timer Effect
  useEffect(() => {
    let trainTimer: NodeJS.Timeout | null = null;
    if (isTraining) {
      trainTimer = setInterval(() => {
        setBatch((currentBatch) => {
          const nextBatch = (currentBatch + 1) % 100;
          if (nextBatch === 0) {
            setEpoch((e) => e + 1);
          }

          const { updatedWeights, batchTrainLoss, batchValLoss } = trainBatchStep(
            biasWeights,
            nextBatch,
            4,
            learningRate
          );

          setBiasWeights(updatedWeights);
          setCurrentTrainLoss(batchTrainLoss);
          setCurrentValLoss(batchValLoss);

          setLossHistory((prev) => {
            const nextHistory = [
              ...prev,
              {
                epoch,
                batch: nextBatch,
                trainLoss: batchTrainLoss,
                valLoss: batchValLoss,
              },
            ];
            return nextHistory.slice(-100);
          });

          return nextBatch;
        });
      }, 75);
    }

    return () => {
      if (trainTimer) clearInterval(trainTimer);
    };
  }, [isTraining, biasWeights, learningRate, epoch]);

  // Reset Training Weights & Loss
  const handleResetTraining = () => {
    setIsTraining(false);
    setEpoch(1);
    setBatch(0);
    const cleanWeights = resetBiasWeights();
    setBiasWeights(cleanWeights);
    setCurrentTrainLoss(2.54);
    setCurrentValLoss(2.68);
    setLossHistory([{ epoch: 1, batch: 0, trainLoss: 2.54, valLoss: 2.68 }]);
  };

  // Manual Candidate Bias Update from Experiment Lab
  const handleUpdateBias = (word: string, delta: number) => {
    setBiasWeights((prev) => {
      const current = prev[word.toLowerCase()] || 0;
      return {
        ...prev,
        [word.toLowerCase()]: Number((current + delta).toFixed(2)),
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B0B0F] font-body-md selection:bg-[#EDE5FF] selection:text-[#5400d6]">
      {/* Fixed Sticky Editorial Header */}
      <Header
        onResetAll={handleResetAll}
        onScrollTo={handleScrollTo}
      />

      <main className="w-full relative pb-28 overflow-x-hidden">
        {/* 01 HERO: THE PROMPT (With 3D Three.js Swarm) */}
        <HeroPrompt
          prompt={prompt}
          onPromptChange={setPrompt}
          onTraceJourney={() => handleScrollTo('journey-flow')}
        />

        {/* THE JOURNEY FLOW (Stages 02 - 06) */}
        <div
          id="journey-flow"
          className="relative z-10 w-full mt-16 md:mt-24 space-y-24 md:space-y-36 px-4 md:px-12 lg:px-24 xl:px-32 max-w-[1400px] mx-auto"
        >
          {/* 02 // TOKENIZATION */}
          <TokenizationStage
            tokens={tokens}
            charCount={prompt.length}
            vocabSize={vocabSize}
          />

          {/* 03 // CONTEXT GRAPH */}
          <ContextGraphStage
            nodes={contextGraph.nodes}
            edges={contextGraph.edges}
          />

          {/* 04 // SCALED DOT-PRODUCT ATTENTION */}
          <AttentionStage
            attention={attention}
          />

          {/* 05 & 06 // PREDICTION & AUTOREGRESSIVE OUTPUT */}
          <PredictionOutputStage
            predictions={predictions}
            generatedText={generatedText}
            isGenerating={isGenerating}
            temperature={temperature}
            onTemperatureChange={setTemperature}
            onGenerateNext={handleGenerateNext}
            onToggleAutoGenerate={handleToggleAutoGenerate}
            onResetOutput={() => setGeneratedText("")}
          />

          {/* HOW AI LEARNS: Gradient Descent Training Loop & Loss Curve */}
          <TrainingStage
            epoch={epoch}
            batch={batch}
            isTraining={isTraining}
            learningRate={learningRate}
            onLearningRateChange={setLearningRate}
            onToggleTraining={handleToggleTraining}
            onStepBatch={handleStepBatch}
            onResetTraining={handleResetTraining}
            lossHistory={lossHistory}
            currentTrainLoss={currentTrainLoss}
            currentValLoss={currentValLoss}
            biasWeightsCount={Object.keys(biasWeights).length}
          />

          {/* EXPERIMENT & VECTOR LAB */}
          <ExperimentStage
            biasWeights={biasWeights}
            onUpdateBias={handleUpdateBias}
            vocabSize={vocabSize}
          />
        </div>
      </main>

      {/* Transparent Educational Footer */}
      <Footer onScrollTo={handleScrollTo} />
    </div>
  );
}
