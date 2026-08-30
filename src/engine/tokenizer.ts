import { TokenItem } from '../types';
import { generateSeededVector } from './prng';

// Vocabulary storage (growing registry mapping token text -> unique sequential ID)
export class TokenizerRegistry {
  private vocab: Map<string, number> = new Map();
  private nextId: number = 101; // Start token IDs from 101 (common transformer convention)

  constructor() {
    // Pre-seed some common foundation tokens
    const seedTokens = ['[PAD]', '[UNK]', '[CLS]', '[SEP]', '[MASK]', 'why', 'is', 'the', 'sky', 'blue', '?'];
    seedTokens.forEach(t => this.getTokenId(t));
  }

  public getTokenId(token: string): number {
    const normalized = token.trim();
    if (!this.vocab.has(normalized)) {
      this.vocab.set(normalized, this.nextId++);
    }
    return this.vocab.get(normalized)!;
  }

  public getVocabMap(): Map<string, number> {
    return new Map(this.vocab);
  }

  public getVocabSize(): number {
    return this.vocab.size;
  }
}

// Global default tokenizer instance
export const globalTokenizer = new TokenizerRegistry();

// Heuristic part of speech / syntax classifier for visualization color tags
export function classifyTokenCategory(token: string): 'noun' | 'verb' | 'adj' | 'punct' | 'other' {
  const t = token.toLowerCase().trim();
  
  if (/^[.,!?;:'"()[\]{}—–-]+$/.test(t)) {
    return 'punct';
  }

  const nouns = new Set([
    'sky', 'sun', 'light', 'earth', 'atmosphere', 'gas', 'gases', 'particle', 'particles',
    'rayleigh', 'scattering', 'reflection', 'absorption', 'physics', 'model', 'eye', 'eyes',
    'wave', 'wavelength', 'spectrum', 'color', 'colors', 'air', 'space', 'ocean', 'photon', 'energy',
    'reason', 'nature', 'vision', 'prism', 'cloud', 'clouds', 'star', 'stars', 'quantum', 'ai'
  ]);

  const verbs = new Set([
    'is', 'are', 'was', 'were', 'appear', 'appears', 'scatter', 'scatters', 'enters', 'enter',
    'makes', 'making', 'see', 'look', 'looks', 'radiates', 'absorbs', 'reflects', 'causes',
    'travel', 'travels', 'bends', 'generates', 'train', 'learns', 'predicts', 'behaves', 'produces'
  ]);

  const adjs = new Set([
    'blue', 'red', 'violet', 'short', 'long', 'visible', 'clear', 'bright', 'deep',
    'tiny', 'dense', 'high', 'low', 'molecular', 'solar', 'atmospheric', 'all', 'small', 'great'
  ]);

  if (nouns.has(t)) return 'noun';
  if (verbs.has(t)) return 'verb';
  if (adjs.has(t)) return 'adj';

  // Common endings
  if (t.endsWith('ing') || t.endsWith('ed')) return 'verb';
  if (t.endsWith('tion') || t.endsWith('ness') || t.endsWith('ity') || t.endsWith('ment')) return 'noun';
  if (t.endsWith('ful') || t.endsWith('ic') || t.endsWith('ive') || t.endsWith('al') || t.endsWith('ous')) return 'adj';

  return 'other';
}

/**
 * Tokenize input text into sequential TokenItems with deterministic embeddings and unique IDs.
 */
export function tokenizeText(
  text: string, 
  tokenizer: TokenizerRegistry = globalTokenizer, 
  embeddingDim: number = 8
): TokenItem[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  // Regex splitting words, contractions, and punctuation symbols
  const rawTokens = text.match(/[\w']+|[^\s\w]/g) || [];

  return rawTokens.map((rawToken, index) => {
    const id = tokenizer.getTokenId(rawToken);
    const category = classifyTokenCategory(rawToken);
    const embedding = generateSeededVector(rawToken.toLowerCase(), embeddingDim);

    return {
      id,
      text: rawToken,
      index,
      length: rawToken.length,
      category,
      embedding,
    };
  });
}
