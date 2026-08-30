import { TokenItem, AttentionData, PredictionCandidate } from '../types';
import { generateSeededVector } from './prng';
import { dotProduct, softmax } from './embeddings';

// Candidate vocabulary bank for next-token predictions
export const DEFAULT_CANDIDATE_WORDS = [
  'scattering',
  'reflection',
  'absorption',
  'physics',
  'light',
  'atmosphere',
  'wavelength',
  'blue',
  'particles',
  'visible',
  'spectrum',
  'sunlight',
  'molecules',
  'energy',
  'color',
  'radiation',
  'eyes',
  'photons',
  'phenomenon',
  'direction',
  'air',
  'gases',
  'nature',
  'science',
];

/**
 * Predict next token candidates using dot product between attention context representation
 * and candidate embeddings, adjusted by trainable bias weights.
 */
export function predictNextToken(
  tokens: TokenItem[],
  attention: AttentionData,
  biasWeights: Record<string, number> = {},
  temperature: number = 1.0,
  candidateList: string[] = DEFAULT_CANDIDATE_WORDS,
  dim: number = 8
): PredictionCandidate[] {
  if (tokens.length === 0 || attention.attendedOutputs.length === 0) {
    return [];
  }

  // Last token's attended representation vector
  const lastIndex = tokens.length - 1;
  const contextVector = attention.attendedOutputs[lastIndex] || new Array(dim).fill(0);

  // Compute logit for each candidate
  const candidatesWithScores = candidateList.map(word => {
    const candidateEmbedding = generateSeededVector(word.toLowerCase(), dim);
    const rawDot = dotProduct(contextVector, candidateEmbedding);
    const bias = biasWeights[word.toLowerCase()] || 0;
    const logit = rawDot + bias;

    return {
      word,
      rawDotProduct: Number(rawDot.toFixed(4)),
      bias: Number(bias.toFixed(4)),
      logit: Number(logit.toFixed(4)),
    };
  });

  // Compute Softmax probabilities with temperature
  const logits = candidatesWithScores.map(c => c.logit);
  const probs = softmax(logits, temperature);

  const results: PredictionCandidate[] = candidatesWithScores.map((c, i) => ({
    word: c.word,
    rawDotProduct: c.rawDotProduct,
    bias: c.bias,
    logit: c.logit,
    prob: Number(probs[i].toFixed(4)),
  }));

  // Sort descending by probability
  return results.sort((a, b) => b.prob - a.prob);
}

/**
 * Sample next word from prediction candidates based on argmax or temperature sampling.
 */
export function sampleNextWord(candidates: PredictionCandidate[], useArgmax: boolean = true): string {
  if (!candidates || candidates.length === 0) return '';
  
  if (useArgmax) {
    return candidates[0].word;
  }

  // Cumulative distribution sampling
  const r = Math.random();
  let cum = 0;
  for (const cand of candidates) {
    cum += cand.prob;
    if (r <= cum) {
      return cand.word;
    }
  }
  return candidates[0].word;
}
