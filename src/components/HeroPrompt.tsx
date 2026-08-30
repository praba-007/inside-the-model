import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HeroPromptProps {
  prompt: string;
  onPromptChange: (newPrompt: string) => void;
  onTraceJourney: () => void;
}

const PRESETS = [
  "Why is the sky blue?",
  "Sunlight enters the atmosphere and scatters blue light.",
  "Light passes through a glass optical prism.",
  "How do attention mechanisms focus on tokens?"
];

export const HeroPrompt: React.FC<HeroPromptProps> = ({
  prompt,
  onPromptChange,
  onTraceJourney,
}) => {
  const threeContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = threeContainerRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const particlesCount = 2000;
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);
    const sizes = new Float32Array(particlesCount);

    const palette = [
      new THREE.Color('#6d28ff'), // Primary
      new THREE.Color('#ffb596'), // Peach
      new THREE.Color('#4E8CFF'), // Blue
      new THREE.Color('#66D9FF'), // Cyan
    ];

    for (let i = 0; i < particlesCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 2.2 + Math.pow(Math.random(), 2) * 1.8;

      const x = r * Math.sin(phi) * Math.cos(theta) * (0.85 + Math.random() * 0.3);
      const y = r * Math.sin(phi) * Math.sin(theta) * (0.65 + Math.random() * 0.3);
      const z = r * Math.cos(phi) * (0.9 + Math.random() * 0.2);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      sizes[i] = Math.random() * 2.2 + 0.8;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const vertexShader = `
      attribute float size;
      attribute vec3 color;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const fragmentShader = `
      varying vec3 vColor;
      void main() {
        float r = distance(gl_PointCoord, vec2(0.5));
        if (r > 0.5) discard;
        float border = smoothstep(0.3, 0.4, r);
        gl_FragColor = vec4(vColor, border * 0.75);
      }
    `;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      vertexColors: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      points.rotation.y += 0.0008;
      points.rotation.x += 0.0004;

      const scale = 1 + Math.sin(Date.now() * 0.001) * 0.025;
      points.scale.set(scale, scale, scale);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section 
      id="hero-prompt"
      className="relative min-h-[90vh] flex flex-col justify-center px-4 md:px-12 lg:px-24 xl:px-32 pt-28 pb-16"
    >
      {/* ThreeJS Background */}
      <div 
        ref={threeContainerRef}
        id="threejs-container-ANIMATION_9" 
        className="absolute inset-0 z-0 pointer-events-none opacity-85"
      />

      <div className="relative z-10 w-full max-w-[1200px] mx-auto">
        {/* Title Lockup */}
        <div className="mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EDE5FF] text-[#5400d6] text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Deterministic Transformer Engine</span>
          </div>

          <h1 className="font-display-xl text-on-surface uppercase tracking-tight">
            INSIDE <br />
            <span className="text-[#5400d6]">THE MODEL</span>
          </h1>

          <p className="font-body-md text-on-surface-variant mt-6 max-w-[540px] text-base md:text-lg">
            A visual journey through the hidden mechanics of large language models. Begin by providing a seed thought, and watch how it transforms through tokenization, context mapping, and attention.
          </p>
        </div>

        {/* Interactive Prompt Area */}
        <div className="relative bg-[#F7F5F0]/90 backdrop-blur-md rounded-[32px] p-6 md:p-10 border border-[#cbc3da] max-w-3xl shadow-sm hover:border-[#5400d6]/50 transition-all">
          <div className="font-label-sm text-[#5400d6] uppercase tracking-widest flex items-center gap-2 mb-4">
            <span className="w-2 h-2 bg-[#5400d6] rounded-full animate-pulse" />
            01 // The Prompt
          </div>

          <div className="relative">
            <textarea
              id="global-prompt-input"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              placeholder="Enter a prompt to begin the journey..."
              spellCheck={false}
              className="w-full bg-transparent font-headline-lg text-2xl md:text-4xl text-on-surface resize-none focus:outline-none placeholder:text-on-surface/20 min-h-[110px] leading-snug"
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-[#cbc3da]/40 mt-2">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs text-on-surface-variant font-medium mr-1">Presets:</span>
                {PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => onPromptChange(p)}
                    className="text-xs px-2.5 py-1 rounded-full bg-white/70 hover:bg-[#EDE5FF] text-on-surface-variant hover:text-[#5400d6] border border-[#cbc3da]/60 transition-colors truncate max-w-[200px]"
                    title={p}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <button
                id="btn-generate-flow"
                onClick={onTraceJourney}
                className="px-7 py-3.5 bg-[#5400d6] text-white font-label-sm text-xs uppercase tracking-wider rounded-full hover:bg-[#4300ab] transition-all flex items-center gap-2 shadow-sm hover:shadow active:scale-95 whitespace-nowrap self-end sm:self-auto"
              >
                <span>Trace Journey</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
