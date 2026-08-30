/**
 * Vector Mathematics & Embedding Operations
 */

// Vector Dot Product: u · v
export function dotProduct(u: number[], v: number[]): number {
  let sum = 0;
  const len = Math.min(u.length, v.length);
  for (let i = 0; i < len; i++) {
    sum += u[i] * v[i];
  }
  return sum;
}

// Vector Magnitude (L2 norm): ||u||_2
export function vectorMagnitude(u: number[]): number {
  return Math.sqrt(u.reduce((sum, val) => sum + val * val, 0)) || 1e-9;
}

// Cosine Similarity: (u · v) / (||u|| ||v||)
export function cosineSimilarity(u: number[], v: number[]): number {
  const dot = dotProduct(u, v);
  const magU = vectorMagnitude(u);
  const magV = vectorMagnitude(v);
  const sim = dot / (magU * magV);
  // Clamp to [-1, 1] to avoid float precision overshoot
  return Math.max(-1, Math.min(1, sim));
}

// Matrix-Vector Product: M · v
export function matrixVectorMultiply(matrix: number[][], vec: number[]): number[] {
  const outDim = matrix[0]?.length || vec.length;
  const result: number[] = new Array(outDim).fill(0);

  for (let col = 0; col < outDim; col++) {
    let sum = 0;
    for (let row = 0; row < vec.length; row++) {
      sum += vec[row] * (matrix[row]?.[col] || 0);
    }
    result[col] = sum;
  }
  return result;
}

// Numerically Stable Softmax: exp(z_i - max) / sum(exp(z_j - max))
export function softmax(logits: number[], temperature: number = 1.0): number[] {
  if (logits.length === 0) return [];
  const temp = Math.max(0.01, temperature);
  
  const maxLogit = Math.max(...logits.map(l => l / temp));
  const expValues = logits.map(l => Math.exp((l / temp) - maxLogit));
  const sumExp = expValues.reduce((sum, v) => sum + v, 0) || 1e-9;

  return expValues.map(v => v / sumExp);
}
