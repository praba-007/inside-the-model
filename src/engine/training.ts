import { TrainingExample, LossPoint } from '../types';
import { tokenizeText } from './tokenizer';
import { computeAttention } from './attention';
import { predictNextToken, DEFAULT_CANDIDATE_WORDS } from './prediction';

// Training Corpus for the model simulation
export const TRAINING_DATASET: TrainingExample[] = [
  { prompt: "Why is the sky blue? Because of light", target: "scattering" },
  { prompt: "Sunlight enters the atmosphere and causes Rayleigh", target: "scattering" },
  { prompt: "Short wavelengths of visible light undergo strong", target: "scattering" },
  { prompt: "The physical process of wave redirection is", target: "reflection" },
  { prompt: "When matter captures radiant energy, it is known as", target: "absorption" },
  { prompt: "The fundamental laws governing the universe are found in", target: "physics" },
  { prompt: "Human vision detects electromagnetic waves called", target: "light" },
  { prompt: "Air molecules fill the Earth's gaseous", target: "atmosphere" },
  { prompt: "Color frequency is inversely related to light", target: "wavelength" },
  { prompt: "Atmospheric gases scatter the short-frequency hue", target: "blue" },
  { prompt: "Microscopic dust and aerosol matter are called", target: "particles" },
  { prompt: "Human optical receptors perceive rays within the", target: "visible" },
  { prompt: "A prism splits white beams into an optical", target: "spectrum" },
  { prompt: "The primary source of solar radiation is", target: "sunlight" },
  { prompt: "Atmospheric nitrogen and oxygen consist of gas", target: "molecules" },
  { prompt: "Photons carry quantum packets of electromagnetic", target: "energy" },
  { prompt: "Visual perception translates wavelengths into", target: "color" },
  { prompt: "Solar energy travels across space as thermal", target: "radiation" },
  { prompt: "Light rays enter retinas and stimulate the", target: "eyes" },
  { prompt: "Light acts as both waves and discrete stream of", target: "photons" },
];

export const VALIDATION_DATASET: TrainingExample[] = [
  { prompt: "Blue light undergoes diffuse atmospheric", target: "scattering" },
  { prompt: "Mirrors demonstrate specular optical", target: "reflection" },
  { prompt: "Dark materials increase thermal", target: "absorption" },
  { prompt: "Quantum mechanics is a branch of theoretical", target: "physics" },
  { prompt: "Electromagnetic radiation visible to humans is", target: "light" },
];

/**
 * Execute a single batch step of Gradient Descent on the bias weights.
 * Update formula: biasWeight[w] += lr * (indicator(w === target) - P(w))
 */
export function trainBatchStep(
  currentWeights: Record<string, number>,
  batchIndex: number,
  batchSize: number = 4,
  learningRate: number = 0.25,
  candidates: string[] = DEFAULT_CANDIDATE_WORDS
): {
  updatedWeights: Record<string, number>;
  batchTrainLoss: number;
  batchValLoss: number;
} {
  const newWeights = { ...currentWeights };
  let totalTrainLoss = 0;

  // Sample batch items from training dataset
  const startIdx = (batchIndex * batchSize) % TRAINING_DATASET.length;
  const batchExamples: TrainingExample[] = [];
  
  for (let i = 0; i < batchSize; i++) {
    const idx = (startIdx + i) % TRAINING_DATASET.length;
    batchExamples.push(TRAINING_DATASET[idx]);
  }

  // Train on each example in batch
  for (const example of batchExamples) {
    const tokens = tokenizeText(example.prompt);
    const attention = computeAttention(tokens);
    const predictions = predictNextToken(tokens, attention, newWeights, 1.0, candidates);

    const target = example.target.toLowerCase();
    const targetPred = predictions.find(p => p.word.toLowerCase() === target);
    const targetProb = targetPred ? targetPred.prob : 0.001;

    // Cross-Entropy Loss: -log(P(target))
    const loss = -Math.log(Math.max(1e-5, targetProb));
    totalTrainLoss += loss;

    // Gradient step for each candidate in the vocabulary:
    // dLoss/dLogit = P(w) - Indicator(w === target)
    // We update weights in direction of -gradient: weight += lr * (Indicator - P(w))
    for (const pred of predictions) {
      const w = pred.word.toLowerCase();
      const indicator = w === target ? 1.0 : 0.0;
      const grad = indicator - pred.prob;
      
      const currentBias = newWeights[w] || 0;
      newWeights[w] = Number((currentBias + learningRate * grad).toFixed(5));
    }
  }

  const avgTrainLoss = totalTrainLoss / batchExamples.length;

  // Compute validation loss on validation dataset
  let totalValLoss = 0;
  for (const valEx of VALIDATION_DATASET) {
    const tokens = tokenizeText(valEx.prompt);
    const attention = computeAttention(tokens);
    const predictions = predictNextToken(tokens, attention, newWeights, 1.0, candidates);
    
    const target = valEx.target.toLowerCase();
    const targetPred = predictions.find(p => p.word.toLowerCase() === target);
    const targetProb = targetPred ? targetPred.prob : 0.001;
    totalValLoss += -Math.log(Math.max(1e-5, targetProb));
  }
  const avgValLoss = totalValLoss / VALIDATION_DATASET.length;

  return {
    updatedWeights: newWeights,
    batchTrainLoss: Number(avgTrainLoss.toFixed(4)),
    batchValLoss: Number(avgValLoss.toFixed(4)),
  };
}

/**
 * Reset bias weights to zero (baseline untrained state).
 */
export function resetBiasWeights(): Record<string, number> {
  const initialWeights: Record<string, number> = {};
  DEFAULT_CANDIDATE_WORDS.forEach(w => {
    initialWeights[w.toLowerCase()] = 0;
  });
  return initialWeights;
}
