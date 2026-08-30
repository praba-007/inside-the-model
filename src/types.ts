export interface TokenItem {
  id: number;
  text: string;
  index: number;
  length: number;
  category: 'noun' | 'verb' | 'adj' | 'punct' | 'other';
  embedding: number[];
}

export interface ContextNode {
  id: number;
  token: string;
  index: number;
  x: number;
  y: number;
  category: 'noun' | 'verb' | 'adj' | 'punct' | 'other';
  embedding: number[];
}

export interface ContextEdge {
  source: number;
  target: number;
  sourceToken: string;
  targetToken: string;
  similarity: number;
  weight: number; // scaled by distance
}

export interface AttentionDetail {
  sourceIndex: number;
  targetIndex: number;
  sourceToken: string;
  targetToken: string;
  rawScore: number;
  scaledScore: number;
  weight: number;
  queryVec: number[];
  keyVec: number[];
}

export interface AttentionData {
  tokens: string[];
  dim: number;
  qMatrix: number[][]; // N x D
  kMatrix: number[][]; // N x D
  vMatrix: number[][]; // N x D
  rawScores: number[][]; // N x N
  weights: number[][]; // N x N (Softmax)
  attendedOutputs: number[][]; // N x D
}

export interface PredictionCandidate {
  word: string;
  logit: number;
  rawDotProduct: number;
  bias: number;
  prob: number;
}

export interface TrainingExample {
  prompt: string;
  target: string;
}

export interface LossPoint {
  epoch: number;
  batch: number;
  trainLoss: number;
  valLoss: number;
}

export interface ModelEngineState {
  prompt: string;
  tokens: TokenItem[];
  contextNodes: ContextNode[];
  contextEdges: ContextEdge[];
  attention: AttentionData;
  predictions: PredictionCandidate[];
  generatedOutput: string;
  isGenerating: boolean;
  temperature: number;
  biasWeights: Record<string, number>;
  vocabulary: Map<string, number>;
  epoch: number;
  batch: number;
  isTraining: boolean;
  learningRate: number;
  lossHistory: LossPoint[];
  currentTrainLoss: number;
  currentValLoss: number;
}
