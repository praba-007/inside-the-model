/**
 * Deterministic PRNG and Hashing algorithms.
 * Guarantees that identical token strings produce the exact same embeddings.
 */

// 32-bit FNV-1a hash of a string
export function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Mulberry32 seeded pseudo-random number generator
export function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate an array of random numbers in range [-1, 1] using seeded PRNG
export function generateSeededVector(seedStr: string, dim: number = 8): number[] {
  const seed = hashString(seedStr);
  const rng = mulberry32(seed);
  const vec: number[] = [];
  
  for (let i = 0; i < dim; i++) {
    // Generate centered values between -1.0 and 1.0
    vec.push((rng() * 2) - 1);
  }
  
  // Normalize vector to unit length
  const mag = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map(v => Number((v / mag).toFixed(4)));
}

// Deterministic projection matrices for Q, K, V (fixed seeds)
export function getFixedProjectionMatrix(name: 'Wq' | 'Wk' | 'Wv', dim: number = 8): number[][] {
  const seed = hashString(`PROJECTION_MATRIX_${name}_DIM_${dim}`);
  const rng = mulberry32(seed);
  const matrix: number[][] = [];
  
  for (let i = 0; i < dim; i++) {
    const row: number[] = [];
    for (let j = 0; j < dim; j++) {
      // Xavier / Glorot initialization scale: sqrt(2 / (dim + dim))
      const scale = Math.sqrt(1 / dim);
      row.push(((rng() * 2) - 1) * scale);
    }
    matrix.push(row);
  }
  return matrix;
}
