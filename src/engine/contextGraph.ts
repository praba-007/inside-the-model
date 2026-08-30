import { TokenItem, ContextNode, ContextEdge } from '../types';
import { cosineSimilarity } from './embeddings';
import { hashString, mulberry32 } from './prng';

/**
 * Generates Context Graph nodes and edge weights based on real pairwise cosine similarities
 * scaled by token positional distance.
 */
export function buildContextGraph(tokens: TokenItem[]): { nodes: ContextNode[]; edges: ContextEdge[] } {
  if (tokens.length === 0) {
    return { nodes: [], edges: [] };
  }

  const N = tokens.length;
  const nodes: ContextNode[] = [];
  const edges: ContextEdge[] = [];

  // Deterministic coordinate generation based on token text & position
  for (let i = 0; i < N; i++) {
    const token = tokens[i];
    const seed = hashString(`NODE_POS_${token.text}_${i}`);
    const rng = mulberry32(seed);

    // Distribute nicely across 15% to 85% range
    // Give a radial or curved flow based on sequence index
    const angle = (i / Math.max(1, N - 1)) * Math.PI * 1.5 - (Math.PI * 0.25);
    const radius = 28 + (rng() * 10);
    const centerX = 50;
    const centerY = 50;

    let x = centerX + Math.cos(angle) * radius + (rng() * 12 - 6);
    let y = centerY + Math.sin(angle) * radius + (rng() * 12 - 6);

    // Keep clamped inside safe bounds
    x = Math.max(12, Math.min(88, x));
    y = Math.max(12, Math.min(88, y));

    nodes.push({
      id: token.id,
      token: token.text,
      index: i,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      category: token.category,
      embedding: token.embedding,
    });
  }

  // Calculate pairwise cosine similarity for all edges
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const sim = cosineSimilarity(tokens[i].embedding, tokens[j].embedding);
      const posDist = Math.abs(i - j);
      
      // Scaled by positional distance decay: 1 / (1 + 0.18 * dist)
      const distanceWeight = 1 / (1 + 0.18 * posDist);
      const effectiveWeight = Math.max(0, sim) * distanceWeight;

      // Keep edges that have meaningful similarity or proximity
      if (effectiveWeight > 0.08 || posDist === 1) {
        edges.push({
          source: i,
          target: j,
          sourceToken: tokens[i].text,
          targetToken: tokens[j].text,
          similarity: Number(sim.toFixed(4)),
          weight: Number(effectiveWeight.toFixed(4)),
        });
      }
    }
  }

  return { nodes, edges };
}
