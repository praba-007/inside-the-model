import React, { useState } from 'react';
import { ContextNode, ContextEdge } from '../types';

interface ContextGraphStageProps {
  nodes: ContextNode[];
  edges: ContextEdge[];
}

export const ContextGraphStage: React.FC<ContextGraphStageProps> = ({ nodes, edges }) => {
  const [hoveredNodeId, setHoveredNodeId] = useState<number | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<ContextEdge | null>(null);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'noun':
        return {
          bg: 'bg-[#4E8CFF]',
          border: 'border-[#4E8CFF]',
          tint: 'rgba(78, 140, 255, 0.18)',
        };
      case 'verb':
        return {
          bg: 'bg-[#ffb596]',
          border: 'border-[#ffb596]',
          tint: 'rgba(255, 181, 150, 0.22)',
        };
      case 'adj':
        return {
          bg: 'bg-[#B9E7B0]',
          border: 'border-[#B9E7B0]',
          tint: 'rgba(185, 231, 176, 0.25)',
        };
      default:
        return {
          bg: 'bg-[#cbc3da]',
          border: 'border-[#cbc3da]',
          tint: 'rgba(203, 195, 218, 0.2)',
        };
    }
  };

  return (
    <section 
      id="context-stage" 
      className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center"
    >
      {/* Left Column: Narrative */}
      <div className="max-w-[520px]">
        <h2 className="font-label-sm text-[#5400d6] uppercase tracking-widest mb-3">
          03 // Context
        </h2>
        <h3 className="font-headline-lg text-3xl md:text-5xl text-on-surface mb-5 font-normal tracking-tight">
          Words gain meaning.
        </h3>
        <p className="font-body-md text-on-surface-variant text-base md:text-lg">
          Tokens are mapped into high-dimensional space. Their position isn't arbitrary; words with similar meanings cluster together. The model begins to understand relationships based on proximity and grammatical function.
        </p>

        <div className="mt-8 p-4 rounded-2xl bg-white/70 border border-[#cbc3da] text-xs font-mono space-y-1.5">
          <div className="flex justify-between items-center text-[#5400d6] font-semibold">
            <span>EDGE COMPUTATION</span>
            <span>Cosine Sim &middot; Positional Decay</span>
          </div>
          <p className="text-on-surface-variant leading-relaxed">
            Edge opacity represents real vector cosine similarity <span className="font-semibold text-on-surface">cos(eᵢ, eⱼ)</span> penalized by relative token index distance <span className="font-semibold text-on-surface">1 / (1 + 0.18·|i - j|)</span>.
          </p>
        </div>
      </div>

      {/* Right Column: Interactive Graph Container */}
      <div className="border border-[#cbc3da] rounded-[40px] p-6 md:p-10 relative overflow-hidden min-h-[460px] md:min-h-[520px] bg-[#F7F5F0] flex items-center justify-center">
        {/* SVG Edges */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" id="context-edges">
          {edges.map((edge, idx) => {
            const sourceNode = nodes[edge.source];
            const targetNode = nodes[edge.target];
            if (!sourceNode || !targetNode) return null;

            const isHighlighted =
              hoveredNodeId === edge.source || hoveredNodeId === edge.target;
            const strokeOpacity = isHighlighted
              ? Math.min(1, edge.weight * 2.2 + 0.25)
              : Math.max(0.12, edge.weight);

            const strokeWidth = isHighlighted ? 2.5 : Math.max(1, edge.weight * 3);

            return (
              <line
                key={`edge-${edge.source}-${edge.target}-${idx}`}
                x1={`${sourceNode.x}%`}
                y1={`${sourceNode.y}%`}
                x2={`${targetNode.x}%`}
                y2={`${targetNode.y}%`}
                stroke={isHighlighted ? '#5400d6' : '#7a7488'}
                strokeOpacity={strokeOpacity}
                strokeWidth={strokeWidth}
                className="transition-all duration-300"
              />
            );
          })}
        </svg>

        {/* Nodes */}
        <div className="absolute inset-0 w-full h-full" id="context-nodes">
          {nodes.map((node) => {
            const colors = getCategoryColor(node.category);
            const isHovered = hoveredNodeId === node.index;

            return (
              <div
                key={`node-${node.index}-${node.token}`}
                onMouseEnter={() => setHoveredNodeId(node.index)}
                onMouseLeave={() => setHoveredNodeId(null)}
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                  backgroundColor: colors.tint,
                }}
                className={`absolute w-14 h-14 -ml-7 -mt-7 rounded-full border-2 ${colors.border} flex flex-col items-center justify-center font-mono text-xs text-[#0B0B0F] transition-all duration-300 cursor-pointer backdrop-blur-sm z-10 select-none ${
                  isHovered
                    ? 'scale-125 shadow-lg z-30 ring-2 ring-[#5400d6]'
                    : 'hover:scale-110 shadow-sm'
                }`}
                title={`Token: "${node.token}" (${node.category})`}
              >
                <span className="font-bold truncate max-w-[46px] px-1 text-center">
                  {node.token.length > 6 ? node.token.substring(0, 5) + '..' : node.token}
                </span>
                <span className="text-[9px] uppercase tracking-tighter opacity-75 font-sans">
                  {node.category.substring(0, 4)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend Badge */}
        <div className="absolute bottom-6 right-6 bg-[#F7F5F0]/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[#cbc3da] flex items-center gap-4 text-xs font-mono shadow-sm z-20">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#4E8CFF]" />
            <span className="text-[#0B0B0F]">Noun</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ffb596]" />
            <span className="text-[#0B0B0F]">Verb</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#B9E7B0]" />
            <span className="text-[#0B0B0F]">Adj</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#cbc3da]" />
            <span className="text-[#0B0B0F]">Punct/Other</span>
          </div>
        </div>
      </div>
    </section>
  );
};
