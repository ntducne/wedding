import React, { useEffect, useRef, useState, useCallback } from 'react';
import { gsap, MorphSVGPlugin } from '../utils/gsapConfig';

export const MORPH_SHAPES = [
  {
    id: 'heart',
    name: 'Song Hỷ Trái Tim',
    path: 'M 60,34 C 54,18 28,14 18,32 C 8,50 26,72 60,98 C 94,72 112,50 102,32 C 92,14 66,18 60,34 Z',
    symbol: '囍',
    subtitle: 'Trăm Năm Hạnh Phúc',
  },
  {
    id: 'diamond',
    name: 'Kim Cương Vĩnh Cửu',
    path: 'M 60,16 L 86,38 L 76,88 L 60,102 L 44,88 L 34,38 Z',
    symbol: '💍',
    subtitle: 'Lời Thề Sắt Son',
  },
  {
    id: 'crown',
    name: 'Vương Miện Hoàng Gia',
    path: 'M 22,86 L 98,86 C 96,72 98,60 96,48 L 80,64 L 60,26 L 40,64 L 24,48 C 22,60 24,72 22,86 Z',
    symbol: '👑',
    subtitle: 'Đính Ước Uyên Ương',
  },
  {
    id: 'star',
    name: 'Bông Hoa Nở Rộ',
    path: 'M 60,16 C 66,36 84,54 104,60 C 84,66 66,84 60,104 C 54,84 36,66 16,60 C 36,54 54,36 60,16 Z',
    symbol: '✦',
    subtitle: 'Ngập Tràn Yêu Thương',
  },
];

export default function WeddingMorphEmblem({
  className = 'w-10 h-10',
  autoCycle = true,
  interval = 4200,
  interactive = true,
  showBadge = false,
  showOuterRing = true,
  strokeWidth = 3.2,
  activeColor = 'gold',
  initialIndex = 0,
  onMorphChange,
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const pathRef = useRef(null);
  const glowRef = useRef(null);
  const symbolRef = useRef(null);
  const isTransitioning = useRef(false);
  const timerRef = useRef(null);

  const morphTo = useCallback((targetIndex) => {
    if (!pathRef.current || isTransitioning.current) return;
    const nextIdx = (targetIndex + MORPH_SHAPES.length) % MORPH_SHAPES.length;
    isTransitioning.current = true;

    const targetShape = MORPH_SHAPES[nextIdx];

    // GSAP MorphSVG transition with luxury ease
    gsap.to(pathRef.current, {
      morphSVG: targetShape.path,
      duration: 1.15,
      ease: 'power2.inOut',
      overwrite: 'auto',
      onComplete: () => {
        isTransitioning.current = false;
        setCurrentIndex(nextIdx);
        onMorphChange?.(targetShape, nextIdx);
      },
    });

    // Subtle pulse on the central symbol & glow
    if (symbolRef.current) {
      gsap.to(symbolRef.current, {
        opacity: 0,
        scale: 0.7,
        duration: 0.35,
        ease: 'power1.in',
        onComplete: () => {
          if (symbolRef.current) {
            symbolRef.current.textContent = targetShape.symbol;
            gsap.to(symbolRef.current, {
              opacity: 0.95,
              scale: 1,
              duration: 0.55,
              ease: 'back.out(1.8)',
            });
          }
        },
      });
    }

    if (glowRef.current) {
      gsap.fromTo(
        glowRef.current,
        { scale: 0.85, opacity: 0.3 },
        { scale: 1.25, opacity: 0.85, duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut' }
      );
    }
  }, [onMorphChange]);

  const handleNext = useCallback(() => {
    morphTo(currentIndex + 1);
  }, [currentIndex, morphTo]);

  // Set up auto-cycling
  useEffect(() => {
    if (!autoCycle) return;
    timerRef.current = setInterval(() => {
      handleNext();
    }, interval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [autoCycle, interval, handleNext]);

  // Cleanup any active GSAP tweens on unmount
  useEffect(() => {
    return () => {
      if (pathRef.current) gsap.killTweensOf(pathRef.current);
      if (symbolRef.current) gsap.killTweensOf(symbolRef.current);
      if (glowRef.current) gsap.killTweensOf(glowRef.current);
    };
  }, []);

  const currentShape = MORPH_SHAPES[currentIndex];

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className} ${
        interactive ? 'cursor-pointer group' : ''
      }`}
      onClick={interactive ? handleNext : undefined}
      title={interactive ? `${currentShape.name} — Nhấn để biến hình` : currentShape.name}
      role={interactive ? 'button' : 'img'}
      aria-label={currentShape.name}
    >
      {/* Background Radial Luxury Glow */}
      <div
        ref={glowRef}
        className="absolute inset-0 rounded-full bg-[#D4AF37]/20 blur-md pointer-events-none transition-transform duration-500 group-hover:scale-125"
      />

      <svg
        viewBox="0 0 120 120"
        className="w-full h-full filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] transform-gpu transition-transform duration-300 group-hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="morphGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2D1" />
            <stop offset="35%" stopColor="#D4AF37" />
            <stop offset="70%" stopColor="#AA822A" />
            <stop offset="100%" stopColor="#F9E8B8" />
          </linearGradient>

          <radialGradient id="morphCenterGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.25" />
            <stop offset="70%" stopColor="#742636" stopOpacity="0.1" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>

          <filter id="goldShineGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="#D4AF37" floodOpacity="0.6" />
          </filter>
        </defs>

        {/* Outer Circular Medallion */}
        {showOuterRing && (
          <g className="opacity-80">
            <circle
              cx="60"
              cy="60"
              r="54"
              stroke="url(#morphGoldGrad)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.6"
            />
            <circle
              cx="60"
              cy="60"
              r="57"
              stroke="url(#morphGoldGrad)"
              strokeWidth="0.8"
              opacity="0.35"
            />
            {/* 4 Cardinal Diamond Accents */}
            <circle cx="60" cy="3" r="1.8" fill="#FFF2D1" />
            <circle cx="117" cy="60" r="1.8" fill="#FFF2D1" />
            <circle cx="60" cy="117" r="1.8" fill="#FFF2D1" />
            <circle cx="3" cy="60" r="1.8" fill="#FFF2D1" />
          </g>
        )}

        {/* Center Glow Disc */}
        <circle cx="60" cy="60" r="42" fill="url(#morphCenterGlow)" />

        {/* PRIMARY MORPHING SVG PATH */}
        <path
          ref={pathRef}
          d={currentShape.path}
          stroke={activeColor === 'gold' ? 'url(#morphGoldGrad)' : activeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="rgba(212, 175, 55, 0.08)"
          filter="url(#goldShineGlow)"
          className="transition-all duration-300"
        />

        {/* Center Subtle Glyph Symbol */}
        <text
          ref={symbolRef}
          x="60"
          y="65"
          textAnchor="middle"
          fill="#FFF2D1"
          fontSize="14"
          fontFamily="serif"
          className="font-bold opacity-90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] pointer-events-none"
        >
          {currentShape.symbol}
        </text>
      </svg>

      {/* Optional caption badge below */}
      {showBadge && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none">
          <span className="text-[9px] font-medium tracking-widest uppercase text-[#D4AF37] bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded-full border border-[#D4AF37]/30">
            {currentShape.name}
          </span>
        </div>
      )}
    </div>
  );
}
