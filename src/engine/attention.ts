import { TokenItem, AttentionData } from '../types';
import { getFixedProjectionMatrix } from './prng';
import { dotProduct, softmax } from './embeddings';

/**
 * Scaled Dot-Product Attention Implementation:
 * Q = E · Wq
 * K = E · Wk
 * V = E · Wv
 * Attention(Q, K, V) = softmax(Q·Kᵀ / √d_k) · V
 */
export function computeAttention(tokens: TokenItem[], dim: number = 8): AttentionData {
  if (tokens.length === 0) {
    return {
      tokens: [],
      dim,
      qMatrix: [],
      kMatrix: [],
      vMatrix: [],
      rawScores: [],
      weights: [],
      attendedOutputs: [],
    };
  }

  const tokenTexts = tokens.map(t => t.text);
  const N = tokens.length;
  const sqrtDk = Math.sqrt(dim);

  // Retrieve fixed seeded projection matrices
  const Wq = getFixedProjectionMatrix('Wq', dim);
  const Wk = getFixedProjectionMatrix('Wk', dim);
  const Wv = getFixedProjectionMatrix('Wv', dim);

  // Compute Q, K, V vectors for each token
  const qMatrix: number[][] = [];
  const kMatrix: number[][] = [];
  const vMatrix: number[][] = [];

  for (let i = 0; i < N; i++) {
    const e = tokens[i].embedding;
    
    // q_i = e_i · Wq
    const q_i: number[] = new Array(dim).fill(0);
    const k_i: number[] = new Array(dim).fill(0);
    const v_i: number[] = new Array(dim).fill(0);

    for (let c = 0; c < dim; c++) {
      for (let r = 0; r < dim; r++) {
        q_i[c] += e[r] * Wq[r][c];
        k_i[c] += e[r] * Wk[r][c];
        v_i[c] += e[r] * Wv[r][c];
      }
    }

    qMatrix.push(q_i);
    kMatrix.push(k_i);
    vMatrix.push(v_i);
  }

  // Compute Scaled Dot Product Scores: S[i][j] = (q_i · k_j) / √dim
  const rawScores: number[][] = [];
  const weights: number[][] = [];

  for (let i = 0; i < N; i++) {
    const rowScores: number[] = [];
    for (let j = 0; j < N; j++) {
      const dot = dotProduct(qMatrix[i], kMatrix[j]);
      const scaled = dot / sqrtDk;
      rowScores.push(scaled);
    }
    rawScores.push(rowScores);

    // Apply Softmax across the row
    const rowWeights = softmax(rowScores, 1.0);
    weights.push(rowWeights);
  }

  // Compute Attended Output Vectors: Z[i] = ∑_j (weights[i][j] * v_j)
  const attendedOutputs: number[][] = [];
  for (let i = 0; i < N; i++) {
    const z_i: number[] = new Array(dim).fill(0);
    for (let j = 0; j < N; j++) {
      const alpha_ij = weights[i][j];
      for (let d = 0; d < dim; d++) {
        z_i[d] += alpha_ij * vMatrix[j][d];
      }
    }
    attendedOutputs.push(z_i);
  }

  return {
    tokens: tokenTexts,
    dim,
    qMatrix,
    kMatrix,
    vMatrix,
    rawScores,
    weights,
    attendedOutputs,
  };
}
