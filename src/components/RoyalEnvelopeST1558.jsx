import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  Heart,
  RotateCcw,
  Clock,
  Send,
  BookOpen,
  Mail,
  Layers,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import './RoyalEnvelopeST1558.css';
import SongHyHeartLogo from './SongHyHeartLogo';
import { gsap, MorphSVGPlugin, pauseScroll, resumeScroll } from '../utils/gsapConfig';
import {
  COUPLE_CONFIG,
  WEDDING_CONFIG,
  EVENTS_CONFIG
} from '../config';


function playOpenChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const freqs = [523.25, 659.25, 783.99, 987.77, 1046.50];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime + idx * 0.08;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  } catch (e) {}
}


function playCloseChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const freqs = [1046.50, 783.99, 659.25, 523.25];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime + idx * 0.07;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.95);
    });
  } catch (e) {}
}


let pageAudioContext;
let pageNoiseBuffer;

function playPageTurnSound(direction = 1) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = pageAudioContext ?? (pageAudioContext = new AudioContext());
    if (ctx.state === 'suspended') void ctx.resume();

    if (!pageNoiseBuffer) {
      pageNoiseBuffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate), ctx.sampleRate);
      const samples = pageNoiseBuffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime;
    const rustle = (start, peak, end, volume, fromHz, toHz) => {
      const source = ctx.createBufferSource();
      source.buffer = pageNoiseBuffer;
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 400;
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(fromHz, now + start);
      lowpass.frequency.exponentialRampToValueAtTime(toHz, now + end);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now + start);
      gain.gain.linearRampToValueAtTime(volume, now + peak);
      gain.gain.linearRampToValueAtTime(0, now + end);
      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(ctx.destination);
      source.start(now + start, Math.random() * 0.1);
      source.stop(now + end);
    };

    // Paper lifts, brushes past the other pages, then settles on the opposite side.
    rustle(0, 0.16, 0.45, 0.055, direction > 0 ? 1100 : 1700, 3200);
    rustle(0.20, 0.43, 0.72, 0.08, 1800, direction > 0 ? 4700 : 3300);
    rustle(0.62, 0.69, 0.82, 0.045, 900, 1500);
  } catch (e) {}
}


function RoyalCorner({ position = 'top-left' }) {
  const rotation = {
    'top-left': 'rotate-0',
    'top-right': 'rotate-90',
    'bottom-right': 'rotate-180',
    'bottom-left': '-rotate-90',
  }[position] || 'rotate-0';

  return (
    <svg
      viewBox="0 0 36 36"
      className={`w-5 h-5 sm:w-6 sm:h-6 pointer-events-none text-[#8B0000] ${rotation}`}
      fill="none"
      stroke="currentColor"
    >
      <path d="M3 33V10C3 6.13 6.13 3 10 3H33" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M6 33V13C6 9.13 9.13 6 13 6H33" strokeWidth="0.8" strokeLinecap="round" strokeOpacity="0.5" />
      <circle cx="10" cy="10" r="1.8" fill="currentColor" fillOpacity="0.85" />
      <path d="M5 5L15 15" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.65" />
      <circle cx="21" cy="6" r="0.9" fill="currentColor" fillOpacity="0.7" />
      <circle cx="6" cy="21" r="0.9" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}


function RoyalWaxSeal({ isOpen = false }) {
  const sealPathRef = useRef(null);
  const sealGlowRef = useRef(null);

  // Closed Song Hỷ Heart vs Open Radiant Starburst Heart
  const closedPath = 'M 50,32 C 50,16 26,14 18,30 C 10,46 26,64 50,86 C 74,64 90,46 82,30 C 74,14 50,16 50,32 Z';
  const openPath = 'M 50,12 C 64,30 84,46 100,50 C 84,54 64,70 50,92 C 36,70 16,54 0,50 C 16,46 36,30 50,12 Z';

  useEffect(() => {
    if (!sealPathRef.current) return;
    gsap.to(sealPathRef.current, {
      morphSVG: isOpen ? openPath : closedPath,
      duration: 0.85,
      ease: 'power2.inOut',
    });

    if (sealGlowRef.current) {
      gsap.fromTo(
        sealGlowRef.current,
        { scale: 0.9, opacity: 0.2 },
        { scale: 1.35, opacity: 0.8, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }
      );
    }
  }, [isOpen]);

  return (
    <div className="relative flex flex-col items-center select-none group">
      <div className="absolute -bottom-3.5 sm:-bottom-4 flex items-center justify-center pointer-events-none z-0">
        <div
          className="w-2.5 sm:w-3 h-5 sm:h-6 bg-gradient-to-b from-invitation-accent to-invitation-accent shadow-md transform -rotate-12 rounded-b-xs border-r border-invitation-accent"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
        />
        <div
          className="w-2.5 sm:w-3 h-5 sm:h-6 bg-gradient-to-b from-invitation-accent to-invitation-accent shadow-md transform rotate-12 -ml-1 rounded-b-xs border-l border-invitation-accent"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
        />
      </div>

      <div
        style={{
          borderRadius: '48% 52% 51% 49% / 50% 48% 52% 50%',
          background: 'radial-gradient(circle at 35% 32%, var(--invitation-accent, #8B0000) 0%, var(--invitation-accent, #8B0000) 45%, var(--invitation-accent, #8B0000) 80%, var(--invitation-accent, #8B0000) 100%)',
          boxShadow: '0 6px 18px rgba(0,0,0,0.75), inset 0 2px 4px rgba(255,255,255,0.4), inset 0 -3px 5px rgba(0,0,0,0.65)',
        }}
        className="w-14 h-14 sm:w-16 sm:h-16 relative flex items-center justify-center z-10 transition-transform duration-300 group-hover:scale-105 border border-invitation-accent shadow-2xl"
      >
        <div
          ref={sealGlowRef}
          className="absolute inset-0 rounded-full bg-invitation-accent/35 blur-sm pointer-events-none opacity-0 transition-opacity"
        />

        <div
          style={{
            boxShadow: 'inset 0 1px 3px rgba(255,255,255,0.4), inset 0 -1px 3px rgba(0,0,0,0.6)',
          }}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-invitation-accent flex items-center justify-center bg-gradient-to-br from-invitation-accent to-invitation-accent overflow-hidden"
        >
          <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-9 sm:h-9 filter drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.9)]">
            <defs>
              <linearGradient id="sealGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#FBD2DA" />
                <stop offset="100%" stopColor="#8B0000" />
              </linearGradient>
            </defs>
            <path
              ref={sealPathRef}
              d={closedPath}
              fill="rgba(255, 229, 153, 0.28)"
              stroke="url(#sealGoldGrad)"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="50" r="2.6" fill="#FFFFFF" opacity="0.9" />
          </svg>
        </div>

        <div className="absolute inset-0 rounded-full border border-invitation-accent opacity-0 group-hover:opacity-40 transition-opacity" />
      </div>

      <div className="mt-0.5 sm:mt-1 z-20">
        <span className="inline-flex items-center gap-1 text-[7.5px] sm:text-[9.5px] font-serif tracking-wider uppercase text-[#FFE5EA] bg-invitation-shade/80 backdrop-blur-sm px-2 sm:px-2.5 py-0.5 rounded-full border border-invitation-accent shadow-lg group-hover:border-invitation-accent transition-all">
          <span>✦</span>
          <span>{isOpen ? 'Thiệp Đã Mở' : 'Chạm mở thiệp'}</span>
          <span>✦</span>
        </span>
      </div>
    </div>
  );
}


function ScallopedFlapLining({ logoColor = '#8B0000', pointing = 'up' }) {
  if (pointing === 'down') {
    return (
      <div className="relative w-full h-full overflow-hidden flex items-start justify-center">
        <svg viewBox="0 0 500 230" className="w-full h-full filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]" preserveAspectRatio="none">
          <defs>
            <filter id="scallopShadowDown" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.35" />
            </filter>
            <linearGradient id="flapInnerGradDown" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8B0000" />
              <stop offset="60%" stopColor="#8B0000" />
              <stop offset="100%" stopColor="#8B0000" />
            </linearGradient>
          </defs>


          <path
            d="M 24 0 L 476 0 Q 500 0, 500 24 Q 488 40, 469 47 Q 456 63, 438 70 Q 425 85, 406 92 Q 394 108, 375 115 Q 363 131, 344 138 Q 331 153, 313 160 Q 300 176, 281 183 Q 269 199, 250 216 Q 231 199, 219 183 Q 200 176, 187 160 Q 169 153, 156 138 Q 138 131, 125 115 Q 106 108, 94 92 Q 75 85, 62 70 Q 44 63, 31 47 Q 12 40, 0 24 Q 0 0, 24 0 Z"
            fill="#FFFFFF"
            filter="url(#scallopShadowDown)"
          />


          <g fill="var(--invitation-accent, #8B0000)" opacity="0.6">
            <circle cx="482" cy="44" r="2.2" /><circle cx="452" cy="67" r="2.2" /><circle cx="420" cy="89" r="2.2" /><circle cx="388" cy="112" r="2.2" />
            <circle cx="356" cy="135" r="2.2" /><circle cx="325" cy="157" r="2.2" /><circle cx="294" cy="180" r="2.2" /><circle cx="263" cy="204" r="2.2" />
            <circle cx="237" cy="204" r="2.2" /><circle cx="206" cy="180" r="2.2" /><circle cx="175" cy="157" r="2.2" /><circle cx="144" cy="135" r="2.2" />
            <circle cx="112" cy="112" r="2.2" /><circle cx="80" cy="89" r="2.2" /><circle cx="48" cy="67" r="2.2" /><circle cx="18" cy="44" r="2.2" />
          </g>


          <path
            d="M 24 0 L 476 0 Q 500 0, 500 24 Q 488 40, 471 46 Q 458 62, 440 68 Q 427 84, 408 90 Q 396 106, 377 113 Q 365 129, 346 136 Q 333 151, 315 158 Q 302 174, 283 181 Q 271 197, 250 208 Q 229 197, 217 181 Q 198 174, 185 158 Q 167 151, 154 136 Q 135 129, 123 113 Q 104 106, 92 90 Q 73 84, 60 68 Q 42 62, 29 46 Q 12 40, 0 24 Q 0 0, 24 0 Z"
            fill="url(#flapInnerGradDown)"
          />


          <path
            d="M 26 2 L 474 2 Q 494 2, 494 24 Q 482 40, 465 46 Q 453 61, 435 68 Q 422 83, 404 89 Q 392 104, 373 111 Q 361 127, 342 134 Q 329 149, 311 156 Q 298 171, 279 178 Q 268 193, 250 203 Q 232 193, 221 178 Q 202 171, 189 156 Q 171 149, 158 134 Q 139 127, 127 111 Q 108 104, 96 89 Q 78 83, 65 68 Q 47 61, 35 46 Q 18 40, 6 24 Q 6 2, 26 2 Z"
            fill="none"
            stroke="var(--invitation-accent, #8B0000)"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
        </svg>
        <div className="absolute top-6 sm:top-8 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
          <SongHyHeartLogo className="w-11 h-11 sm:w-14 sm:h-14 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]" color={logoColor} strokeWidth={4.2} />
        </div>
      </div>
    );
  }


  return (
    <div className="relative w-full h-full overflow-hidden flex items-end justify-center">
      <svg viewBox="0 0 500 230" className="w-full h-full filter drop-shadow-[0_-6px_14px_rgba(0,0,0,0.55)]" preserveAspectRatio="none">
        <defs>
          <filter id="scallopShadowUp" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="-3" stdDeviation="3" floodOpacity="0.35" />
          </filter>
          <linearGradient id="flapInnerGradUp" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#8B0000" />
            <stop offset="60%" stopColor="#8B0000" />
            <stop offset="100%" stopColor="#8B0000" />
          </linearGradient>
        </defs>


        <path
          d="M 24 230 L 476 230 Q 500 230 500 206 Q 488 190 469 183 Q 456 167 438 160 Q 425 145 406 138 Q 394 122 375 115 Q 363 99 344 92 Q 331 77 313 70 Q 300 54 281 47 Q 269 31 250 14 Q 231 31 219 47 Q 200 54 187 70 Q 169 77 156 92 Q 138 99 125 115 Q 106 122 94 138 Q 75 145 62 160 Q 44 167 31 183 Q 12 190 0 206 Q 0 230 24 230 Z"
          fill="#FFFFFF"
          filter="url(#scallopShadowUp)"
        />


        <path
          d="M 24 230 L 476 230 Q 500 230 500 206 Q 488 190 471 184 Q 458 168 440 162 Q 427 146 408 140 Q 396 124 377 117 Q 365 101 346 94 Q 333 79 315 72 Q 302 56 283 49 Q 271 33 250 22 Q 229 33 217 49 Q 198 56 185 72 Q 167 79 154 94 Q 135 101 123 117 Q 104 124 92 140 Q 73 146 60 162 Q 42 168 29 184 Q 12 190 0 206 Q 0 230 24 230 Z"
          fill="url(#flapInnerGradUp)"
        />


        <path
          d="M 40 226 L 460 226 Q 476 226 468 210 L 260 30 Q 250 18 240 30 L 32 210 Q 24 226 40 226 Z"
          fill="#FFFFFF"
        />
      </svg>


      <div className="absolute top-3.5 sm:top-5 inset-x-0 flex flex-col items-center pointer-events-none">
        <p className="font-serif italic text-xs sm:text-sm md:text-base text-[#2A080E] font-medium leading-tight lowercase tracking-tight text-center">
          you've<br />made<br />our day.
        </p>
      </div>
    </div>
  );
}







export function MagnoliaLineArt({ className = "w-48 h-48", color = "#FFFFFF", strokeWidth = 1.8 }) {
  return (
    <svg viewBox="0 0 220 220" className={className} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 15,215 C 35,185 55,150 68,110 C 74,90 78,72 82,50" />
      <path d="M 38,175 C 18,165 12,142 22,130 C 34,124 48,140 48,158" />
      <path d="M 22,130 C 32,145 42,156 48,158" strokeWidth={1.2} />
      <path d="M 72,125 C 98,130 115,148 110,165 C 102,172 82,158 70,138" />
      <path d="M 68,110 C 52,95 40,75 45,58 C 50,45 66,55 78,78" />
      <path d="M 82,50 C 72,28 88,12 100,18 C 110,24 110,45 94,68" />
      <path d="M 94,68 C 110,52 132,52 142,68 C 148,82 130,100 110,108" />
      <path d="M 78,78 C 84,88 100,100 110,108 C 100,122 84,126 68,110" />
      <path d="M 82,68 C 86,58 94,54 100,60 C 104,68 96,78 88,84" strokeWidth={1.2} />
      <path d="M 90,82 C 94,92 105,98 115,96" strokeWidth={1.2} />
    </svg>
  );
}


export function CoupleLineArt({ className = "w-40 h-52", color = "#FFFFFF", strokeWidth = 1.8 }) {
  return (
    <svg viewBox="0 0 160 210" className={className} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 95,20 C 82,20 72,28 72,42 C 72,50 76,58 74,68 C 72,74 65,77 65,82 C 65,86 70,88 74,90 C 78,92 82,98 82,105 C 82,112 78,118 72,125" />
      <path d="M 95,20 C 112,20 128,28 128,45 C 128,58 122,70 125,82 C 127,95 132,108 132,122 C 132,135 125,145 122,158" />
      <path d="M 74,68 C 79,72 88,78 88,88 C 88,96 82,102 82,108 C 82,114 86,118 92,120 C 97,122 98,128 97,135 C 94,146 84,155 84,168 C 84,178 90,188 95,198" />
      <path d="M 88,88 C 102,95 110,108 110,125 C 110,145 98,160 95,180 C 93,192 98,202 102,208" />
      <path d="M 48,145 C 55,138 65,136 72,140 C 78,144 80,152 76,160 C 70,172 58,185 52,205" />
      <path d="M 125,82 C 115,86 108,98 108,110" />
    </svg>
  );
}


export function MonogramCapsule({ groomInitial = "C", brideInitial = "G", className = "w-9 h-16" }) {
  return (
    <div className={`${className} rounded-full border border-invitation-accent/80 flex flex-col items-center justify-center py-1 shadow-md bg-invitation-accent/50 backdrop-blur-sm select-none`}>
      <span className="font-serif text-xs sm:text-sm text-[#FFFFFF] leading-none font-semibold">{groomInitial}</span>
      <div className="h-[0.5px] w-3 sm:w-3.5 bg-invitation-paper/40 my-0.5"></div>
      <span className="font-serif text-xs sm:text-sm text-[#FFFFFF] leading-none font-semibold">{brideInitial}</span>
    </div>
  );
}


function TulipLineArt({ className = '', color = 'currentColor' }) {
  return (
    <svg viewBox="0 0 110 240" fill="none" stroke={color} strokeWidth="0.85" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M57 235C77 174 77 97 68 48M58 229C62 176 39 148 30 116M64 205C90 170 92 139 87 111C76 142 70 159 64 205ZM64 205C78 173 84 145 87 111M62 192C49 180 23 167 18 139C43 151 58 169 62 192ZM18 139C33 165 49 169 62 192M72 149C57 129 48 108 51 82C69 105 74 124 72 149ZM51 82L72 149" />
      <path d="M68 49C48 43 42 24 48 12C51 6 57 10 60 7C65 1 70 9 74 7C80 5 83 12 87 14C92 30 81 45 68 49ZM68 49C56 35 51 21 54 10M68 49C63 31 59 17 60 7M68 49C77 33 80 19 74 7M68 49C86 30 87 22 83 12M68 49C69 31 75 18 67 7M48 12C62 21 55 32 68 49M87 14C72 22 80 37 68 49" />
      <path d="M30 117C14 111 8 99 11 87C12 82 17 84 20 78C25 74 29 79 32 78C37 77 39 83 42 85C51 102 42 114 30 117ZM30 117C20 101 17 91 20 78M30 117C32 101 24 86 25 78M30 117C41 101 39 89 32 78M11 87C24 92 17 107 30 117M42 85C32 93 41 106 30 117" />
    </svg>
  );
}

function WeddingCardPaper({ children, className = '', white = false, isCompact = false }) {
  return (
    <div className={`st1594-paper ${white ? 'st1594-white' : ''} ${isCompact ? 'st1594-compact' : ''} ${className}`}>
      <div className="st1594-inner-frame" aria-hidden="true" />
      <div className="st1594-content">{children}</div>
    </div>
  );
}

function WeddingInitials({ data, className = '' }) {
  const initial = (person) => (person.shortName || person.fullName || '').trim().split(/\s+/).pop()?.[0] || '';
  return <div className={`st1594-initials ${className}`}><span>{initial(data.groom)}</span><span>{initial(data.bride)}</span></div>;
}

export function WeddingReceptionCard({ data, guestName, isCompact = false }) {
  const w = data.wedding;
  return (
    <WeddingCardPaper className="st1594-reception" isCompact={isCompact}>
      <TulipLineArt className="st1594-reception-flower" />
      <div className="st1594-reception-copy">
        <p className="st1594-small st1594-uppercase">Trân trọng kính mời {guestName || 'quý khách'}<br />đến dự buổi tiệc chung vui<br />cùng gia đình chúng tôi tại</p>
        <h2 className="st1594-venue">{w.venueName}</h2>
        <p className="st1594-small">{w.address}</p>
        <div className="st1594-schedule">
          <div><p>VÀO LÚC {w.receptionTime}</p><p className="st1594-uppercase">{w.dayOfWeek}</p><p className="st1594-date">{w.day} | {w.month} | {w.year}</p></div>
          <div className="st1594-timeline"><p>♧ &nbsp; ĐÓN KHÁCH<br />&nbsp; &nbsp; {w.receptionTime}</p>{w.partyTime && <p>◎ &nbsp; NHẬP TIỆC<br />&nbsp; &nbsp; {w.partyTime}</p>}</div>
        </div>
        {w.lunarDate && <p className="st1594-lunar">({w.lunarDate})</p>}
        <p className="st1594-small st1594-uppercase st1594-welcome">Hân hạnh được đón tiếp!</p>
        <p className="st1594-script st1594-signoff">Thank you !</p>
      </div>
    </WeddingCardPaper>
  );
}

export function WeddingCeremonyCard({ data, isCompact = false }) {
  const w = data.wedding;
  return (
    <WeddingCardPaper white className="st1594-ceremony" isCompact={isCompact}>
      <WeddingInitials data={data} className="st1594-corner-initials" />
      <div className="st1594-families">{[data.groom, data.bride].map((person, index) => <div key={index}><p>{index === 0 ? 'NHÀ TRAI' : 'NHÀ GÁI'}</p><p>{person.parents?.father}</p><p>{person.parents?.mother}</p><p>{person.parents?.address}</p></div>)}</div>
      <p className="st1594-small st1594-uppercase">Trân trọng báo tin<br />Lễ thành hôn của con chúng tôi</p>
      <div className="st1594-couple-names"><h3>{data.groom.fullName}</h3><h3>{data.bride.fullName}</h3></div>
      <div className="st1594-ceremony-date"><div><p className="st1594-small st1594-uppercase">Hôn lễ được cử hành tại</p><h4>{w.ceremonyLocation || 'Tư Gia'}</h4><p className="st1594-small">VÀO LÚC {w.ceremonyTime}</p></div><div><strong>{w.day}</strong><p className="st1594-small">THÁNG {w.month}/{w.year}</p>{w.lunarDate && <p className="st1594-lunar">({w.lunarDate})</p>}</div></div>
    </WeddingCardPaper>
  );
}

export function WeddingMonogramCard({ data, isCompact = false }) {
  return (
    <WeddingCardPaper className="st1594-monogram" isCompact={isCompact}>
      <div className="st1594-monogram-art"><TulipLineArt /><WeddingInitials data={data} /></div>
      <p className="st1594-cover-names"><span>{data.groom.shortName || data.groom.fullName}</span><span>&amp; {data.bride.shortName || data.bride.fullName}</span></p>
      <p className="st1594-save-date">SAVE THE DATE</p>
      <p className="st1594-cover-date">{data.wedding.dateCompact}</p>
    </WeddingCardPaper>
  );
}

export function WeddingThankYouCard({ isCompact = false }) {
  return <WeddingCardPaper white className="st1594-thankyou" isCompact={isCompact}><p className="st1594-script">Thank you</p><TulipLineArt /></WeddingCardPaper>;
}

export function WeddingTimelineCard({ data, isCompact = false }) {
  const w = data.wedding;
  return (
    <WeddingCardPaper white className="st1594-timeline-card" isCompact={isCompact}>
      <WeddingInitials data={data} className="st1594-corner-initials" />
      <div className="text-center pt-2">
        <span className="st1594-small st1594-uppercase tracking-[0.25em] text-[#8B0000] font-bold block mb-1">
          CHƯƠNG TRÌNH HÔN LỄ
        </span>
        <h3 className="font-serif text-[6cqw] font-bold text-[#8B0000] leading-tight mb-2.5 uppercase tracking-wide">
          Wedding Timeline
        </h3>

        <div className="space-y-2 text-left border-l border-invitation-accent ml-3 pl-3 py-0.5 text-[2.85cqw]">
          <div className="relative">
            <span className="absolute -left-[16px] top-1 w-2 h-2 rounded-full bg-invitation-accent" />
            <strong className="text-[#8B0000] block">{w.ceremonyTime || '09:00'} · LỄ GIA TIÊN</strong>
            <span className="text-[#79515C] text-[2.4cqw]">Nghi thức thành hôn cử hành tại Tư Gia</span>
          </div>
          <div className="relative">
            <span className="absolute -left-[16px] top-1 w-2 h-2 rounded-full bg-invitation-accent" />
            <strong className="text-[#8B0000] block">{w.receptionTime || '18:00'} · ĐÓN KHÁCH</strong>
            <span className="text-[#79515C] text-[2.4cqw]">Check-in & Chụp ảnh lưu niệm tại Photobooth</span>
          </div>
          <div className="relative">
            <span className="absolute -left-[16px] top-1 w-2 h-2 rounded-full bg-invitation-accent" />
            <strong className="text-[#8B0000] block">{w.partyTime || '19:15'} · LỄ CƯỚI CHÍNH THỨC</strong>
            <span className="text-[#79515C] text-[2.4cqw]">Lễ rước dâu rể, nghi thức cắt bánh & rót rượu</span>
          </div>
          <div className="relative">
            <span className="absolute -left-[16px] top-1 w-2 h-2 rounded-full bg-invitation-accent" />
            <strong className="text-[#8B0000] block">19:45 · KHAI TIỆC MỪNG</strong>
            <span className="text-[#79515C] text-[2.4cqw]">Thưởng thức tiệc tối cùng hai bên gia đình</span>
          </div>
          <div className="relative">
            <span className="absolute -left-[16px] top-1 w-2 h-2 rounded-full bg-invitation-accent" />
            <strong className="text-[#8B0000] block">20:30 · ÂM NHẠC & AFTER PARTY</strong>
            <span className="text-[#79515C] text-[2.4cqw]">Hòa tấu âm nhạc & chụp hình kỷ niệm</span>
          </div>
        </div>

        <p className="font-serif italic text-[2.4cqw] text-[#8B0000]/70 mt-3">
          “Hân hạnh được đón tiếp và chung vui cùng quý khách”
        </p>
      </div>
    </WeddingCardPaper>
  );
}

export function WeddingGuideCard({ data, onOpenRsvp, isCompact = false }) {
  const w = data.wedding;
  return (
    <WeddingCardPaper className="st1594-guide" isCompact={isCompact}>
      <TulipLineArt className="st1594-reception-flower" />
      <div className="text-center pt-2">
        <span className="st1594-small st1594-uppercase tracking-[0.25em] text-[#8B0000] font-bold block mb-1">
          HƯỚNG DẪN DỰ TIỆC
        </span>
        <h3 className="font-serif text-[6cqw] font-bold text-[#FFFFFF] leading-tight mb-2 uppercase tracking-wide">
          Dress Code & Lưu Ý
        </h3>

        <div className="my-2 flex items-center justify-center gap-3">
          <div className="flex flex-col items-center gap-1">
            <span className="w-5 h-5 rounded-full border border-invitation-accent/50 shadow-md bg-invitation-accent" />
            <span className="text-[2.4cqw] text-white/90">Bordeaux</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="w-5 h-5 rounded-full border border-invitation-accent/50 shadow-md bg-invitation-paper" />
            <span className="text-[2.4cqw] text-white/90">Warm White</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="w-5 h-5 rounded-full border border-invitation-accent/50 shadow-md bg-invitation-accent" />
            <span className="text-[2.4cqw] text-white/90">Gold</span>
          </div>
        </div>

        <div className="text-left space-y-1 bg-invitation-shade/30 p-2.5 rounded-xl border border-invitation-accent/15 text-[2.7cqw] my-2">
          <p className="text-white/95">📍 <strong>Địa điểm:</strong> {w.venueName} · {w.hallName || 'Sảnh Grand Ballroom'}</p>
          <p className="text-white/95">⏰ <strong>Đón khách:</strong> {w.receptionTime || '18:00'} · <strong>Khai tiệc:</strong> {w.partyTime || '19:15'}</p>
          <p className="text-white/80">🚗 <strong>Gửi xe:</strong> Vui lòng theo hướng dẫn của trung tâm tiệc cưới</p>
          <p className="text-white/80">🌱 <strong>Tiệc chay:</strong> Vui lòng đăng ký trước qua nút RSVP bên dưới</p>
        </div>

        <div className="mt-2 pt-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenRsvp) onOpenRsvp();
            }}
            className="px-3.5 py-1.5 rounded-full bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent text-[2.8cqw] font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 cursor-pointer inline-flex items-center gap-1.5"
          >
            <Heart size={10} fill="currentColor" />
            <span>Xác Nhận Tham Dự (RSVP)</span>
          </button>
        </div>
      </div>
    </WeddingCardPaper>
  );
}

export function WeddingLaceFlapPage({ isCompact = false }) {
  return (
    <WeddingCardPaper className="st1594-envelope" isCompact={isCompact}>
      <svg viewBox="0 0 350 480" preserveAspectRatio="none" className="st1594-envelope-shape" aria-hidden="true">
        <path d="M0 205Q0 188 10 180L167 26Q175 18 183 26L340 180Q350 188 350 205V455H0Z" fill="var(--invitation-accent, #8B0000)" />
        <path d="M12 203V194L169 41Q175 35 181 41L338 194V203L175 360Z" fill="#FFFFFF" />
        <path d="M12 203H338L175 360Z" fill="#f7f5f3" />
        <path d="M0 205L175 362L350 205V455H0Z" fill="var(--invitation-accent, #8B0000)" />
        <path d="M0 455L148 302Q151 299 155 299H195Q199 299 202 302L350 455" fill="var(--invitation-accent, #8B0000)" stroke="var(--invitation-accent, #8B0000)" strokeWidth=".7" />
      </svg>
      <TulipLineArt className="st1594-envelope-flower" color="#8B0000" />
    </WeddingCardPaper>
  );
}

export function WeddingEnvelopeCoverPage({ data, guestName, isCompact = false }) {
  return (
    <WeddingCardPaper className="st1594-envelope-cover" isCompact={isCompact}>
      <TulipLineArt className="st1594-envelope-cover-flower" />
      <div className="st1594-envelope-names">{data.groom.shortName || data.groom.fullName}<br />&amp; {data.bride.shortName || data.bride.fullName}</div>
      <div className="st1594-guest"><p>Kính mời</p><p>{guestName || 'Quý Khách'}</p></div>
      <p className="st1594-envelope-footer">{data.wedding.dateCompact} &nbsp; | &nbsp; {data.wedding.venueName}</p>
    </WeddingCardPaper>
  );
}


export function WeddingRsvpBackPage({ data, onOpenRsvp, isCompact = false }) {
  return (
    <div className={`paper-card-white rounded-r-2xl ${isCompact ? 'p-2.5 sm:p-4' : 'p-5 sm:p-7'} text-center relative max-w-md mx-auto w-full h-full flex flex-col justify-between border-r border-y border-invitation-accent overflow-hidden select-none shadow-lg`}>
      <div className={`border border-invitation-accent ${isCompact ? 'p-1.5 sm:p-3' : 'p-4 sm:p-5'} rounded-xl w-full h-full flex flex-col justify-between`}>
        <div>
          <span className="text-[7px] sm:text-[8px] font-bold tracking-[0.25em] text-[#8B0000] uppercase block">
            HƯỚNG DẪN DỰ TIỆC
          </span>
          <h4 className={`font-serif ${isCompact ? 'text-base sm:text-xl' : 'text-2xl'} text-[#8B0000] font-bold mt-0.5`}>
            Lời Nhắn Gửi Yêu Thương
          </h4>
        </div>

        <div className="my-0.5 text-left space-y-1 bg-invitation-accent/5 p-2 rounded-lg border border-invitation-accent text-[7px] sm:text-[9px]">
          <div className="flex items-start gap-1 text-[#3D1821]">
            <span className="text-[#8B0000] font-bold">📍</span>
            <span><strong>Địa điểm:</strong> {data.wedding.venueName} · {data.wedding.hallName}</span>
          </div>
          <div className="flex items-start gap-1 text-[#3D1821]">
            <span className="text-[#8B0000] font-bold">⏰</span>
            <span><strong>Đón khách:</strong> 18:00 · <strong>Khai tiệc:</strong> 19:15</span>
          </div>
          <div className="flex items-start gap-1 text-[#3D1821]">
            <span className="text-[#8B0000] font-bold">👗</span>
            <span><strong>Dress Code:</strong> Bordeaux · Warm White · Neutral</span>
          </div>
        </div>

        <div className="pt-0.5">
          <p className="font-serif italic text-[7px] sm:text-[8px] text-[#79515C] mb-1 leading-tight">
            “Rất mong nhận được phản hồi sớm để chúng tôi chuẩn bị chu đáo nhất.”
          </p>
          <button
            onClick={onOpenRsvp}
            className="w-full py-1.5 sm:py-2 rounded-xl bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent text-[9px] sm:text-xs font-bold tracking-wider uppercase transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 border border-invitation-accent cursor-pointer"
          >
            <Heart size={11} fill="currentColor" className="text-[#8B0000]" />
            <span>Xác Nhận Tham Dự (RSVP)</span>
          </button>
        </div>
      </div>
    </div>
  );
}


export default function RoyalEnvelopeST1558({ isOpen, onClose, onOpenRsvp, onExitComplete }) {

  const [isBifoldOpen, setIsBifoldOpen] = useState(false);

  // Pause smooth scroll while envelope modal is active to prevent scroll leak
  useEffect(() => {
    if (isOpen) {
      pauseScroll();
    } else {
      resumeScroll();
    }
    return () => {
      resumeScroll();
    };
  }, [isOpen]);





  const [bookSpread, setBookSpread] = useState(0);
  const [turnDirection, setTurnDirection] = useState(1);
  const [flippingLeaf, setFlippingLeaf] = useState(null);

  const [viewMode, setViewMode] = useState('static');
  const [focusedCard, setFocusedCard] = useState(null);
  const [guestName, setGuestName] = useState('Quý Khách & Người Thương');
  const [isEditingGuest, setIsEditingGuest] = useState(false);
  const exportLock = useRef(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [exportError, setExportError] = useState('');

  const [envelopeSide, setEnvelopeSide] = useState('back');

  const [hoveredEnvelopeCard, setHoveredEnvelopeCard] = useState(null);

  const MODAL_CARDS = [
    { id: 'ceremony', label: '01 · Báo Hỷ Tư Gia' },
    { id: 'monogram', label: '02 · Bìa Nghệ Thuật' },
    { id: 'timeline', label: '03 · Lịch Trình Tiệc' },
    { id: 'reception', label: '04 · Thiệp Mời Tiệc' },
    { id: 'guide', label: '05 · Hướng Dẫn & Dress Code' },
    { id: 'thankyou', label: '06 · Thiệp Cảm Ơn' },
  ];

  const handlePrevCard = () => {
    const currentIndex = MODAL_CARDS.findIndex((c) => c.id === focusedCard);
    const prevIndex = (currentIndex - 1 + MODAL_CARDS.length) % MODAL_CARDS.length;
    setFocusedCard(MODAL_CARDS[prevIndex].id);
  };

  const handleNextCard = () => {
    const currentIndex = MODAL_CARDS.findIndex((c) => c.id === focusedCard);
    const nextIndex = (currentIndex + 1) % MODAL_CARDS.length;
    setFocusedCard(MODAL_CARDS[nextIndex].id);
  };


  useEffect(() => {
    if (!focusedCard) return;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') handlePrevCard();
      else if (e.key === 'ArrowRight') handleNextCard();
      else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setFocusedCard(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [focusedCard]);


  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const guest = params.get('to') || params.get('guest');
      if (guest) {
        setGuestName(decodeURIComponent(guest));
      }

      setViewMode('static');
    }
  }, []);


  const handleExitComplete = () => {
    if (isOpen) return;
    setIsBifoldOpen(false);
    setBookSpread(0);
    setFlippingLeaf(null);
    setFocusedCard(null);
    setEnvelopeSide('back');
    onExitComplete?.();
  };


  const handleToggleBifold = () => {
    if (viewMode === 'bifold') {
      if (flippingLeaf !== null) return;
      if (bookSpread === 0) {
        handleTurnBookPage(1);
      } else {
        goToSpread(0);
      }
    } else {
      if (envelopeSide === 'front') {
        setEnvelopeSide('back');
        playOpenChime();
        setIsBifoldOpen(true);
        return;
      }
      if (!isBifoldOpen) {
        playOpenChime();
        setIsBifoldOpen(true);
      } else {
        playCloseChime();
        setFocusedCard(null);
        setIsBifoldOpen(false);
      }
    }
  };


  const handleTurnBookPage = (delta) => {
    if (flippingLeaf !== null) return;

    if (delta > 0) {
      if (bookSpread >= 3) return;
      const targetLeaf = bookSpread + 1;
      playPageTurnSound(1);
      setTurnDirection(1);
      setFlippingLeaf(targetLeaf);
      setBookSpread((prev) => prev + 1);
      setTimeout(() => setFlippingLeaf(null), 850);
    } else {
      if (bookSpread <= 0) return;
      const targetLeaf = bookSpread;
      playPageTurnSound(-1);
      setTurnDirection(-1);
      setFlippingLeaf(targetLeaf);
      setBookSpread((prev) => prev - 1);
      setTimeout(() => setFlippingLeaf(null), 850);
    }
  };


  const goToSpread = (targetSpread) => {
    if (flippingLeaf !== null || targetSpread === bookSpread) return;
    const dir = targetSpread > bookSpread ? 1 : -1;
    playPageTurnSound(dir);
    setTurnDirection(dir);
    setFlippingLeaf(dir > 0 ? targetSpread : bookSpread);
    setBookSpread(targetSpread);
    setTimeout(() => setFlippingLeaf(null), 850);
  };


  const getLeafZIndex = (leafId) => {
    if (flippingLeaf === leafId) return 50;
    if (leafId === 1) {
      return bookSpread === 0 ? 30 : 10;
    }
    if (leafId === 2) {
      if (bookSpread === 0) return 20;
      if (bookSpread === 1) return 30;
      return 15;
    }
    if (leafId === 3) {
      if (bookSpread <= 1) return 10;
      if (bookSpread === 2) return 30;
      return 20;
    }
    return 10;
  };


  const isTopRight = (leafId) => {
    if (leafId === 1) return bookSpread === 0;
    if (leafId === 2) return bookSpread === 1;
    if (leafId === 3) return bookSpread === 2;
    return false;
  };


  const isTopLeft = (leafId) => {
    if (leafId === 1) return bookSpread === 1;
    if (leafId === 2) return bookSpread === 2;
    if (leafId === 3) return bookSpread === 3;
    return false;
  };


  const currentData = {
    groom: COUPLE_CONFIG.groom,
    bride: COUPLE_CONFIG.bride,
    wedding: {
      day: WEDDING_CONFIG.day,
      month: '12',
      year: '2026',
      dayOfWeek: WEDDING_CONFIG.dayOfWeek,
      dateCompact: WEDDING_CONFIG.dateCompact,
      lunarDate: WEDDING_CONFIG.lunarDate,
      ceremonyTime: '09:00',
      ceremonyLocation: EVENTS_CONFIG.ceremony.locationName,
      receptionTime: EVENTS_CONFIG.reception.receptionTime,
      venueName: EVENTS_CONFIG.reception.locationName,
      hallName: '',
      address: EVENTS_CONFIG.reception.address,
    },
  };

  const handleExportCards = async (format) => {
    if (exportLock.current) return;
    exportLock.current = true;
    setIsExporting(true);
    setExportError('');
    setExportStatus('Đang chuẩn bị font và 6 thẻ…');
    const cards = [
      { id: 'bao-hy-tu-gia', element: <WeddingCeremonyCard data={currentData} /> },
      { id: 'bia-nghe-thuat', element: <WeddingMonogramCard data={currentData} /> },
      { id: 'lich-trinh', element: <WeddingTimelineCard data={currentData} /> },
      { id: 'thiep-moi-tiec', element: <WeddingReceptionCard data={currentData} guestName={guestName} /> },
      { id: 'huong-dan-dresscode', element: <WeddingGuideCard data={currentData} /> },
      { id: 'cam-on', element: <WeddingThankYouCard /> },
    ].map((card) => ({ widthMm: 140, heightMm: 198, ...card }));
    try {
      const { exportWeddingCards } = await import('../utils/exportWeddingCards.jsx');
      await exportWeddingCards({ cards, format, onProgress: setExportStatus });
      setExportStatus(format === 'pdf' ? 'Đã tạo PDF 6 trang.' : 'Đã tạo ZIP chứa 6 ảnh PNG.');
    } catch (error) {
      console.error('Wedding card export failed:', error);
      setExportStatus('');
      setExportError('Chưa tải được bộ thẻ. Vui lòng kiểm tra kết nối và thử lại.');
    } finally {
      exportLock.current = false;
      setIsExporting(false);
    }
  };

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isOpen && <motion.div
        key="wedding-dialog"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-invitation-shade/15 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      >
        <button
          onClick={(event) => { event.stopPropagation(); onClose(); }}
          aria-label="Đóng"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white bg-invitation-shade/40 hover:bg-invitation-shade/60 p-2 rounded-full backdrop-blur-sm transition-colors z-[60] cursor-pointer"
        >
          <X size={20} />
        </button>
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 12, transition: { duration: 0.22, ease: 'easeOut' } }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Thiệp cưới"
          className="relative w-full max-w-5xl p-2 sm:p-4 my-2 text-center max-h-[96svh] flex flex-col"
        >

          <div className="hidden flex-wrap items-center justify-between gap-2 border-b border-invitation-accent pb-2.5 mb-3 shrink-0 text-left px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-invitation-accent animate-pulse" />
              <span className="text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[#FFFFFF] uppercase">
                {viewMode === 'envelope'
                  ? (isBifoldOpen
                      ? '✉️ PHONG BÌ ĐÃ MỞ NẮP V-FLAP & RUỘT THIỆP'
                      : (envelopeSide === 'front'
                          ? '💌 MẶT TRƯỚC BÌ THƯ HOA TULIP (@ST 1594)'
                          : '💌 PHONG BÌ NIÊM PHONG SÁP HOÀNG GIA'))
                  : viewMode === 'bifold'
                    ? (bookSpread === 0
                        ? '📕 SÁCH THIỆP ĐANG ĐÓNG (BÌA 1: LINE-ART)'
                        : bookSpread === 1
                          ? '📖 SÁCH LẬT: TRANG 2 (NẮP MỞ) & TRANG 3 (BÁO HỶ)'
                          : bookSpread === 2
                            ? '📖 SÁCH LẬT: TRANG 4 (TIỆC CƯỚI) & TRANG 5 (28 12 25)'
                            : '📖 SÁCH LẬT: TRANG 6 (VỎ BÌ THƯ) & BÌA SAU (RSVP)')
                    : '✨ TOÀN BỘ 6 MẢNH THIỆP CƯỚI CHUẨN MẪU @ST 1594'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              <div className="relative flex items-center bg-invitation-shade/60 p-0.5 rounded-full border border-invitation-accent/15 text-[9px] sm:text-[10px]">
                {/* Tạm ẩn chế độ này; chỉ dùng sách lật.
                <button
                  onClick={() => setViewMode('envelope')}
                  className={`relative px-2.5 py-1 rounded-full transition-colors flex items-center gap-1 cursor-pointer ${
                    viewMode === 'envelope' ? 'text-white font-bold' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {viewMode === 'envelope' && (
                    <motion.div
                      layoutId="activeViewModeTab"
                      className="absolute inset-0 bg-invitation-accent rounded-full shadow border border-invitation-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    <Mail size={11} />
                    <span>Phong Bì 3D</span>
                  </span>
                </button>
                */}
                <button
                  onClick={() => {
                    setViewMode('bifold');
                    setBookSpread(0);
                  }}
                  className={`relative px-2.5 py-1 rounded-full transition-colors flex items-center gap-1 cursor-pointer ${
                    viewMode === 'bifold' ? 'text-white font-bold' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {viewMode === 'bifold' && (
                    <motion.div
                      layoutId="activeViewModeTab"
                      className="absolute inset-0 bg-invitation-accent rounded-full shadow border border-invitation-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    <BookOpen size={11} />
                    <span>Sách Lật 6 Trang</span>
                  </span>
                </button>
                {/* Tạm ẩn chế độ này; chỉ dùng sách lật.
                <button
                  onClick={() => setViewMode('flatlay')}
                  className={`relative px-2.5 py-1 rounded-full transition-colors flex items-center gap-1 cursor-pointer ${
                    viewMode === 'flatlay' ? 'text-white font-bold' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {viewMode === 'flatlay' && (
                    <motion.div
                      layoutId="activeViewModeTab"
                      className="absolute inset-0 bg-invitation-accent rounded-full shadow border border-invitation-accent"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    <Layers size={11} />
                    <span>Toàn Bộ 6 Thẻ</span>
                  </span>
                </button>
                */}
              </div>


              <button
                onClick={handleToggleBifold}
                className={`px-3.5 py-1 rounded-full font-bold text-[10px] sm:text-xs tracking-wider uppercase transition-all shadow flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                  (viewMode === 'bifold' ? bookSpread > 0 : isBifoldOpen)
                    ? 'bg-invitation-paper hover:bg-invitation-soft text-invitation-accent border border-invitation-edge'
                    : 'bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent border border-invitation-edge'
                }`}
              >
                {(viewMode === 'bifold' ? bookSpread > 0 : isBifoldOpen) ? (
                  <>
                    <RotateCcw size={12} />
                    <span>{viewMode === 'bifold' ? 'Đóng Sách Lại ↺' : 'Gập Thiệp Vào'}</span>
                  </>
                ) : (
                  <>
                    <BookOpen size={12} />
                    <span>{viewMode === 'bifold' ? 'Mở Sách Thiệp ✦' : 'Gập Mở Thiệp Ra'}</span>
                  </>
                )}
              </button>
            </div>
          </div>


          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain px-1 sm:px-3 py-2 sm:py-3 flex flex-col items-center justify-center w-full min-h-0 modal-gold-scrollbar"
          >
          <AnimatePresence mode="wait">

            {viewMode === 'static' && (
              <motion.article
                key="static-invitation"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="relative mx-auto w-full max-w-2xl overflow-hidden border border-invitation-accent bg-invitation-paper px-5 py-5 text-[#48252A] shadow-[0_24px_80px_rgba(0,0,0,0.3)] sm:px-10 sm:py-6"
              >
                <div className="pointer-events-none absolute inset-2 border border-invitation-accent/45 sm:inset-3" />
                <img src="/magnolia_flower_dark_st1517.png" alt="" className="pointer-events-none absolute -left-5 -top-7 w-20 opacity-[0.12] sm:w-28" />
                <img src="/couple_lineart_st1517.png" alt="" className="pointer-events-none absolute -bottom-8 -right-4 w-16 opacity-[0.08] brightness-0 sm:w-24" />
                <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
                  <div className="flex items-center justify-center gap-3">
                    <img src="/magnolia_flower_dark_st1517.png" alt="" className="h-8 w-auto opacity-65" />
                    <span className="text-[8px] font-semibold uppercase tracking-[0.28em] text-[#9A7840] sm:text-[9px]">THIỆP MỜI</span>
                    <img src="/magnolia_flower_dark_st1517.png" alt="" className="h-8 w-auto -scale-x-100 opacity-65" />
                  </div>
                  <p className="mt-1 font-serif text-[10px] uppercase tracking-[0.15em] text-[#79515C]">Trân trọng kính mời {guestName}</p>
                  <h2 className="mt-1 font-serif text-lg text-[#7D1828] sm:text-xl">
                    {COUPLE_CONFIG.groom.shortName} <span className="mx-1 italic text-[#B99A62]">&</span> {COUPLE_CONFIG.bride.shortName}
                  </h2>

                  <section className="relative mt-4 w-full overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-invitation-accent via-invitation-accent to-invitation-accent px-5 py-5 text-left text-white shadow-[0_18px_45px_rgba(84,20,31,0.28)] sm:px-8 sm:py-7">
                    <div className="pointer-events-none absolute inset-2 rounded-[1.1rem] border border-invitation-accent/45 sm:inset-3" />
                    <img src="/magnolia_flower_st1517.png" alt="" className="pointer-events-none absolute -bottom-8 -right-3 w-28 opacity-20 sm:w-36" />
                    <div className="relative grid grid-cols-[1fr_58px] items-center gap-3 sm:grid-cols-[1fr_76px] sm:gap-6">
                      <div>
                        <p className="text-[8px] font-semibold uppercase tracking-[0.24em] text-[#F1DFAE] sm:text-[9px]">{EVENTS_CONFIG.reception.subtitle}</p>
                        <h3 className="mt-2 font-serif text-2xl leading-tight sm:text-3xl">{EVENTS_CONFIG.reception.title}</h3>
                        <p className="mt-3 text-sm font-semibold tracking-wide text-white sm:text-base">{EVENTS_CONFIG.reception.receptionTime}</p>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#F1DFAE]">{WEDDING_CONFIG.dateCompact} · {WEDDING_CONFIG.dayOfWeek}</p>
                        <div className="my-3 h-px w-12 bg-invitation-accent/70" />
                        <p className="font-serif text-base sm:text-lg">{EVENTS_CONFIG.reception.locationName}</p>
                        <p className="mt-1 max-w-md text-[10px] leading-4 text-white/80 sm:text-xs">{EVENTS_CONFIG.reception.venueDetails}</p>
                      </div>
                      <div className="flex h-28 items-center justify-center rounded-xl bg-invitation-paper p-1.5 shadow-md sm:h-40 sm:p-2">
                        <img src={WEDDING_CONFIG.day === '19' ? '/didot_191226_st1517.png' : '/didot_271226_st1517.png'} alt={WEDDING_CONFIG.dateCompact} className="h-full w-auto object-contain" />
                      </div>
                    </div>
                  </section>

                  <p className="mt-3 max-w-lg text-[10px] leading-4 text-[#79515C] sm:text-[11px]">{WEDDING_CONFIG.invitationMessage.replace(/[“”]/g, '')}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
                    <button onClick={onOpenRsvp} className="rounded-full bg-invitation-accent px-5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-invitation-on-accent shadow transition hover:bg-invitation-accent">Xác nhận tham dự</button>
                    <a href={EVENTS_CONFIG.reception.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="px-2 py-2 text-[9px] font-semibold uppercase tracking-[0.15em] text-[#7D1828] underline decoration-[#B99A62] underline-offset-4">Xem đường đi</a>
                  </div>
                </div>
              </motion.article>
            )}

            {viewMode === 'bifold' && (
              <motion.div
                key="bifold"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className="w-full flex flex-col items-center my-auto py-2"
              >
                <p className="sr-only">
                  {bookSpread === 0
                    ? '📕 Cuốn sách thiệp cưới đang gập đóng. Chạm trực tiếp vào bìa sách để lật mở!'
                    : `📖 Đang mở Trang ${bookSpread === 1 ? '2 & 3' : bookSpread === 2 ? '4 & 5' : '6 & Bìa Sau'}. Chạm vào trang bên phải để lật tiếp, trang bên trái để lật lùi.`}
                </p>


                <div
                  style={{
                    perspective: 2400,
                  }}
                  className="relative flex items-center justify-center my-2 select-none"
                >




                  <motion.div
                    animate={{
                      x: bookSpread === 0 ? '-25%' : '0%',
                      rotateX: bookSpread === 0 ? 3 : 1.5,
                    }}
                    transition={{ duration: 0.85, ease: [0.35, 0, 0.25, 1] }}
                    style={{ transformStyle: 'preserve-3d', WebkitTransformStyle: 'preserve-3d' }}
                    className="relative w-[350px] sm:w-[560px] md:w-[660px] h-[295px] sm:h-[425px] md:h-[485px]"
                  >

                    <div
                      style={{
                        clipPath: bookSpread > 0
                          ? 'inset(0 0 0 0 round 16px)'
                          : 'inset(0 0 0 50% round 16px)',
                        transition: 'clip-path 0.85s cubic-bezier(0.35, 0, 0.25, 1)',
                      }}
                      className="absolute -inset-1 sm:-inset-2 rounded-2xl bg-gradient-to-br from-invitation-accent via-invitation-accent to-invitation-shade border border-invitation-accent shadow-[0_25px_60px_rgba(0,0,0,0.85)] pointer-events-none -z-10"
                    />


                    <div
                      style={{
                        opacity: bookSpread > 0 ? 1 : 0,
                        transition: 'opacity 0.4s ease',
                      }}
                      className="absolute top-0 bottom-0 left-0 w-1/2 rounded-l-2xl bg-invitation-accent border-l border-t border-b border-invitation-accent shadow-inner overflow-hidden pointer-events-none z-5"
                    >
                      <div className="absolute inset-0 bg-gradient-to-tr from-invitation-shade/50 via-transparent to-invitation-paper/5" />
                      <div className="absolute inset-2 border border-invitation-accent rounded-xl flex items-center justify-center">
                        <SongHyHeartLogo className="w-12 h-12 opacity-15" color="gold" />
                      </div>
                    </div>


                    <div
                      className="absolute top-0 bottom-0 left-1/2 w-1/2 rounded-r-2xl overflow-hidden shadow-2xl border-y border-r border-invitation-accent z-6"
                      style={{ pointerEvents: bookSpread === 3 && flippingLeaf === null ? 'auto' : 'none' }}
                    >
                      <WeddingRsvpBackPage data={currentData} onOpenRsvp={onOpenRsvp} isCompact={true} />
                      <div className="absolute bottom-2 right-2 z-25">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                            if (onOpenRsvp) onOpenRsvp();
                          }}
                          className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent text-[8px] sm:text-[9px] font-bold border border-invitation-accent shadow flex items-center gap-1 cursor-pointer hover:scale-105 transition-all"
                        >
                          <span>Xác Nhận RSVP ↗</span>
                        </button>
                      </div>
                    </div>


                    <div
                      style={{
                        width: `${Math.max(2, (3 - bookSpread) * 3 + 2)}px`,
                        transition: 'width 0.85s ease',
                      }}
                      className="absolute top-1 bottom-1 -right-2 rounded-r-sm bg-gradient-to-r from-invitation-accent via-invitation-soft to-invitation-soft border-y border-r border-invitation-accent/60 shadow-[2px_0_4px_rgba(0,0,0,0.4)] pointer-events-none z-5"
                    />
                    {bookSpread > 0 && (
                      <div
                        style={{
                          width: `${Math.max(2, bookSpread * 3)}px`,
                          transition: 'width 0.85s ease',
                        }}
                        className="absolute top-1 bottom-1 -left-2 rounded-l-sm bg-gradient-to-l from-invitation-accent via-invitation-soft to-invitation-soft border-y border-l border-invitation-accent/60 shadow-[-2px_0_4px_rgba(0,0,0,0.4)] pointer-events-none z-5"
                      />
                    )}


                    <motion.div
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: '50%',
                        width: '50%',
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        WebkitTransformStyle: 'preserve-3d',
                        zIndex: getLeafZIndex(1),
                      }}
                      animate={{
                        rotateY: bookSpread >= 1 ? -180 : 0,
                        rotateZ: flippingLeaf === 1 ? (turnDirection > 0 ? -2 : 2) : 0,
                      }}
                      whileHover={
                        flippingLeaf === null ? (
                          bookSpread === 0 ? { rotateY: -7, transition: { duration: 0.25 } }
                          : (bookSpread === 1 ? { rotateY: -173, transition: { duration: 0.25 } } : undefined)
                        ) : undefined
                      }
                      transition={{
                        duration: 0.85,
                        ease: [0.35, 0, 0.25, 1],
                      }}
                      onAnimationComplete={() => {
                        setFlippingLeaf(null);
                      }}
                      className="h-full select-none"
                    >

                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          pointerEvents: isTopRight(1) && flippingLeaf === null ? 'auto' : 'none',
                        }}
                        onClick={() => handleTurnBookPage(1)}
                        className="rounded-r-2xl overflow-hidden shadow-2xl border-y border-r border-invitation-accent cursor-pointer group"
                        title="Chạm vào bìa để mở cuốn sách cưới"
                      >
                        <WeddingMonogramCard data={currentData} isCompact={true} />


                        <div className="absolute top-0 bottom-0 left-0 w-4 sm:w-6 bg-gradient-to-r from-invitation-shade via-invitation-accent to-invitation-accent border-r border-invitation-accent flex flex-col justify-between items-center py-2.5 z-20 shadow-[2px_0_6px_rgba(0,0,0,0.6)]">
                          <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-invitation-accent" />
                          <span className="text-[#8B0000] text-[8px] sm:text-[10px] select-none font-serif">✦</span>
                          <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-invitation-accent" />
                        </div>


                        {bookSpread === 0 && (
                          <>
                            <div className="absolute top-1 bottom-1 -right-2 w-2.5 rounded-r-sm bg-gradient-to-r from-invitation-accent via-invitation-soft to-invitation-soft border-y border-r border-invitation-accent/60 shadow-[2px_0_4px_rgba(0,0,0,0.4)] pointer-events-none" />
                            <div className="absolute -bottom-2 left-4 right-1 h-2 rounded-b-sm bg-gradient-to-b from-invitation-accent via-invitation-soft to-invitation-soft border-x border-b border-invitation-accent/60 shadow-[0_2px_4px_rgba(0,0,0,0.4)] pointer-events-none" />
                          </>
                        )}


                        {bookSpread === 0 && (
                          <div className="absolute bottom-3 inset-x-0 text-center z-20 pointer-events-none">
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-invitation-shade/85 text-[#FFE5EA] text-[10px] sm:text-xs font-bold border border-invitation-accent shadow-2xl backdrop-blur-md animate-pulse">
                              <BookOpen size={12} className="text-[#8B0000]" />
                              <span>Chạm vào bìa để mở sách ✦</span>
                            </span>
                          </div>
                        )}

                        <div className="absolute top-0 bottom-0 left-0 w-8 bg-gradient-to-r from-invitation-shade/40 to-transparent pointer-events-none z-15" />
                      </div>


                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                          pointerEvents: isTopLeft(1) && flippingLeaf === null ? 'auto' : 'none',
                        }}
                        onClick={() => handleTurnBookPage(-1)}
                        className="rounded-r-2xl overflow-hidden shadow-2xl border-y border-r border-invitation-accent cursor-pointer group"
                        title="Chạm vào trang để gập bìa sách lại"
                      >
                        <WeddingLaceFlapPage data={currentData} isCompact={true} />


                        <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-invitation-shade/60 via-invitation-shade/20 to-transparent pointer-events-none z-15" />


                        <div className="absolute bottom-2 left-2 z-25">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setFocusedCard('lace');
                            }}
                            className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-invitation-shade/75 hover:bg-invitation-shade/95 text-[#FFE5EA] text-[8px] sm:text-[9px] font-medium border border-invitation-accent shadow backdrop-blur-sm flex items-center gap-1 cursor-pointer hover:scale-105 transition-all"
                          >
                            <span>Xem to ↗</span>
                          </button>
                        </div>


                        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-25">
                          <span className="px-2 py-0.5 rounded-full bg-invitation-shade/70 text-[#8B0000] text-[8px] sm:text-[9px] border border-invitation-accent backdrop-blur-sm shadow">
                            ◀ Gập bìa lại
                          </span>
                        </div>
                      </div>


                      {flippingLeaf === 1 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.45, 0] }}
                          transition={{ duration: 0.85, ease: 'easeInOut' }}
                          className="absolute inset-0 bg-gradient-to-r from-invitation-shade/50 via-invitation-paper/20 to-transparent pointer-events-none z-30"
                        />
                      )}
                    </motion.div>


                    <motion.div
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: '50%',
                        width: '50%',
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        WebkitTransformStyle: 'preserve-3d',
                        zIndex: getLeafZIndex(2),
                      }}
                      animate={{
                        rotateY: bookSpread >= 2 ? -180 : 0,
                        rotateZ: flippingLeaf === 2 ? (turnDirection > 0 ? -2 : 2) : 0,
                      }}
                      whileHover={
                        flippingLeaf === null ? (
                          bookSpread === 1 ? { rotateY: -6, transition: { duration: 0.25 } }
                          : (bookSpread === 2 ? { rotateY: -174, transition: { duration: 0.25 } } : undefined)
                        ) : undefined
                      }
                      transition={{
                        duration: 0.85,
                        ease: [0.35, 0, 0.25, 1],
                      }}
                      onAnimationComplete={() => {
                        setFlippingLeaf(null);
                      }}
                      className="h-full select-none"
                    >

                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          pointerEvents: isTopRight(2) && flippingLeaf === null ? 'auto' : 'none',
                        }}
                        onClick={() => handleTurnBookPage(1)}
                        className="rounded-r-2xl overflow-hidden shadow-2xl border-y border-r border-invitation-accent cursor-pointer group"
                        title="Chạm vào trang để lật sang trang sau"
                      >
                        <WeddingCeremonyCard data={currentData} isCompact={true} />


                        <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-invitation-shade/60 via-invitation-shade/20 to-transparent pointer-events-none z-15" />


                        <div className="absolute bottom-2 right-2 z-25">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setFocusedCard('ceremony');
                            }}
                            className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent text-[8px] sm:text-[9px] font-bold border border-invitation-accent shadow flex items-center gap-1 cursor-pointer hover:scale-105 transition-all"
                          >
                            <span>Xem to ↗</span>
                          </button>
                        </div>


                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-25">
                          <span className="px-2 py-0.5 rounded-full bg-invitation-shade/70 text-[#8B0000] text-[8px] sm:text-[9px] border border-invitation-accent backdrop-blur-sm shadow">
                            Lật tiếp theo ▶
                          </span>
                        </div>
                      </div>


                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                          pointerEvents: isTopLeft(2) && flippingLeaf === null ? 'auto' : 'none',
                        }}
                        onClick={() => handleTurnBookPage(-1)}
                        className="rounded-r-2xl overflow-hidden shadow-2xl border-y border-r border-invitation-accent cursor-pointer group"
                        title="Chạm vào trang để lật lùi lại"
                      >
                        <WeddingReceptionCard data={currentData} guestName={guestName} onOpenRsvp={onOpenRsvp} isCompact={true} />


                        <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-invitation-shade/60 via-invitation-shade/20 to-transparent pointer-events-none z-15" />


                        <div className="absolute bottom-2 left-2 z-25">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setFocusedCard('reception');
                            }}
                            className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-invitation-shade/75 hover:bg-invitation-shade/95 text-[#FFE5EA] text-[8px] sm:text-[9px] font-medium border border-invitation-accent shadow backdrop-blur-sm flex items-center gap-1 cursor-pointer hover:scale-105 transition-all"
                          >
                            <span>Xem to ↗</span>
                          </button>
                        </div>


                        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-25">
                          <span className="px-2 py-0.5 rounded-full bg-invitation-shade/70 text-[#8B0000] text-[8px] sm:text-[9px] border border-invitation-accent backdrop-blur-sm shadow">
                            ◀ Lật lùi lại
                          </span>
                        </div>
                      </div>


                      {flippingLeaf === 2 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.45, 0] }}
                          transition={{ duration: 0.85, ease: 'easeInOut' }}
                          className="absolute inset-0 bg-gradient-to-r from-invitation-shade/50 via-invitation-paper/20 to-transparent pointer-events-none z-30"
                        />
                      )}
                    </motion.div>


                    <motion.div
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: '50%',
                        width: '50%',
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        WebkitTransformStyle: 'preserve-3d',
                        zIndex: getLeafZIndex(3),
                      }}
                      animate={{
                        rotateY: bookSpread >= 3 ? -180 : 0,
                        rotateZ: flippingLeaf === 3 ? (turnDirection > 0 ? -2 : 2) : 0,
                      }}
                      whileHover={
                        flippingLeaf === null ? (
                          bookSpread === 2 ? { rotateY: -6, transition: { duration: 0.25 } }
                          : (bookSpread === 3 ? { rotateY: -174, transition: { duration: 0.25 } } : undefined)
                        ) : undefined
                      }
                      transition={{
                        duration: 0.85,
                        ease: [0.35, 0, 0.25, 1],
                      }}
                      onAnimationComplete={() => {
                        setFlippingLeaf(null);
                      }}
                      className="h-full select-none"
                    >

                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          pointerEvents: isTopRight(3) && flippingLeaf === null ? 'auto' : 'none',
                        }}
                        onClick={() => handleTurnBookPage(1)}
                        className="rounded-r-2xl overflow-hidden shadow-2xl border-y border-r border-invitation-accent cursor-pointer group"
                        title="Chạm vào trang để lật sang trang sau"
                      >
                        <WeddingThankYouCard isCompact={true} />


                        <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-invitation-shade/60 via-invitation-shade/20 to-transparent pointer-events-none z-15" />


                        <div className="absolute bottom-2 right-2 z-25">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setFocusedCard('thankyou');
                            }}
                            className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent text-[8px] sm:text-[9px] font-bold border border-invitation-accent shadow flex items-center gap-1 cursor-pointer hover:scale-105 transition-all"
                          >
                            <span>Xem to ↗</span>
                          </button>
                        </div>


                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-25">
                          <span className="px-2 py-0.5 rounded-full bg-invitation-shade/70 text-[#8B0000] text-[8px] sm:text-[9px] border border-invitation-accent backdrop-blur-sm shadow">
                            Lật tiếp theo ▶
                          </span>
                        </div>
                      </div>


                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                          pointerEvents: isTopLeft(3) && flippingLeaf === null ? 'auto' : 'none',
                        }}
                        onClick={() => handleTurnBookPage(-1)}
                        className="rounded-r-2xl overflow-hidden shadow-2xl border-y border-r border-invitation-accent cursor-pointer group"
                        title="Chạm vào trang để lật lùi lại"
                      >
                        <WeddingEnvelopeCoverPage data={currentData} guestName={guestName} isCompact={true} />


                        <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-invitation-shade/60 via-invitation-shade/20 to-transparent pointer-events-none z-15" />


                        <div className="absolute bottom-2 left-2 z-25">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setFocusedCard('envelope_cover');
                            }}
                            className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-invitation-shade/75 hover:bg-invitation-shade/95 text-[#FFE5EA] text-[8px] sm:text-[9px] font-medium border border-invitation-accent shadow backdrop-blur-sm flex items-center gap-1 cursor-pointer hover:scale-105 transition-all"
                          >
                            <span>Xem to ↗</span>
                          </button>
                        </div>


                        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-25">
                          <span className="px-2 py-0.5 rounded-full bg-invitation-shade/70 text-[#8B0000] text-[8px] sm:text-[9px] border border-invitation-accent backdrop-blur-sm shadow">
                            ◀ Lật lùi lại
                          </span>
                        </div>
                      </div>


                      {flippingLeaf === 3 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.45, 0] }}
                          transition={{ duration: 0.85, ease: 'easeInOut' }}
                          className="absolute inset-0 bg-gradient-to-r from-invitation-shade/50 via-invitation-paper/20 to-transparent pointer-events-none z-30"
                        />
                      )}
                    </motion.div>


                    {bookSpread > 0 && (
                      <>
                        <div className="absolute top-0 bottom-0 left-1/2 -ml-[2px] w-[4px] bg-gradient-to-r from-invitation-shade via-invitation-shade to-invitation-shade border-x border-invitation-accent z-40 pointer-events-none shadow-2xl" />
                        <div className="absolute top-0 bottom-0 left-1/2 -ml-8 w-16 bg-gradient-to-r from-transparent via-invitation-shade/40 to-transparent z-38 pointer-events-none" />
                      </>
                    )}


                    <AnimatePresence>
                      {bookSpread > 0 && (
                        <motion.div
                          initial={{ y: -60, opacity: 0 }}
                          animate={{ y: 0, opacity: 1, rotate: [0, 1.5, -1, 0] }}
                          exit={{ y: -60, opacity: 0 }}
                          transition={{ duration: 0.8, delay: 0.2, ease: [0.34, 1.25, 0.64, 1] }}
                          style={{
                            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%)',
                          }}
                          className="absolute top-0 left-1/2 -ml-2 sm:-ml-2.5 w-4 sm:w-5 h-[55%] sm:h-[60%] z-45 pointer-events-none shadow-[2px_4px_10px_rgba(0,0,0,0.8)]"
                        >
                          <div className="w-full h-full bg-gradient-to-r from-invitation-accent via-invitation-soft to-invitation-accent" />
                        </motion.div>
                      )}
                    </AnimatePresence>


                    {bookSpread > 0 && (
                      <>
                        <div className="absolute top-1 left-1 w-3 sm:w-4 h-3 sm:h-4 border-t-2 border-l-2 border-invitation-accent rounded-tl-sm pointer-events-none z-35" />
                        <div className="absolute bottom-1 left-1 w-3 sm:w-4 h-3 sm:h-4 border-b-2 border-l-2 border-invitation-accent rounded-bl-sm pointer-events-none z-35" />
                        <div className="absolute top-1 right-1 w-3 sm:w-4 h-3 sm:h-4 border-t-2 border-r-2 border-invitation-accent rounded-tr-sm pointer-events-none z-35" />
                        <div className="absolute bottom-1 right-1 w-3 sm:w-4 h-3 sm:h-4 border-b-2 border-r-2 border-invitation-accent rounded-br-sm pointer-events-none z-35" />
                      </>
                    )}
                  </motion.div>
                </div>



              </motion.div>
            )}


            {viewMode === 'envelope' && (
              <motion.div
                key="envelope"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className={`w-full flex flex-col items-center justify-center my-auto ${isBifoldOpen ? 'pt-28 sm:pt-36' : 'pt-20 sm:pt-28'} pb-6`}
              >
                {!isBifoldOpen && (
                  <p className="text-[11px] sm:text-xs text-[#FFFFFF]/85 mb-2.5 font-light text-center max-w-md px-2">
                    {envelopeSide === 'front'
                      ? '💌 Mặt trước bì thư cưới hoàng gia @ST 1594. Chạm phong bì hoặc nút lật để sang mặt nắp mở 3D.'
                      : '💌 Chạm vào con dấu sáp hoặc nút mở để lật nắp 3D và bung toàn bộ thiệp cưới.'}
                  </p>
                )}


                {!isBifoldOpen && (
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEnvelopeSide((s) => (s === 'back' ? 'front' : 'back'));
                      }}
                      className="px-3 py-1 rounded-full bg-invitation-shade/60 hover:bg-invitation-shade/80 text-[#8B0000] border border-invitation-accent text-[10px] sm:text-xs font-medium backdrop-blur-sm transition-all shadow-md flex items-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95"
                    >
                      <RotateCcw size={11} />
                      <span>
                        {envelopeSide === 'back'
                          ? '↺ Xem Mặt Trước Bì Thư (@ST 1594)'
                          : '↺ Xem Mặt Sau Nắp Mở 3D'}
                      </span>
                    </button>
                  </div>
                )}


                <div
                  style={{ perspective: 1400 }}
                  className="relative w-full max-w-[460px] sm:max-w-lg aspect-[16/10.5] mx-auto cursor-pointer group select-none transition-all duration-300 my-3"
                >

                  <motion.div
                    style={{
                      transformStyle: 'preserve-3d',
                      WebkitTransformStyle: 'preserve-3d',
                    }}
                    animate={{
                      rotateY: envelopeSide === 'front' ? 180 : 0,
                    }}
                    transition={{
                      duration: 0.65,
                      ease: [0.35, 0, 0.2, 1],
                    }}
                    className="relative w-full h-full"
                  >

                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-0"
                      onClick={handleToggleBifold}
                      onMouseLeave={() => setHoveredEnvelopeCard(null)}
                    >

                      <div
                        style={{
                          background: 'linear-gradient(160deg, var(--invitation-accent, #8B0000) 0%, var(--invitation-accent, #8B0000) 55%, var(--invitation-accent, #8B0000) 100%)',
                        }}
                        className="absolute inset-0 rounded-2xl sm:rounded-3xl border border-invitation-accent shadow-[0_25px_60px_-10px_rgba(0,0,0,0.9),0_0_25px_rgba(139,0,0,0.15)] overflow-hidden"
                      >

                        <div className="absolute inset-2 sm:inset-3 rounded-xl sm:rounded-2xl border border-invitation-accent pointer-events-none" />
                        <div className="absolute top-2.5 left-2.5"><RoyalCorner position="top-left" /></div>
                        <div className="absolute top-2.5 right-2.5"><RoyalCorner position="top-right" /></div>
                        <div className="absolute bottom-2.5 left-2.5"><RoyalCorner position="bottom-left" /></div>
                        <div className="absolute bottom-2.5 right-2.5"><RoyalCorner position="bottom-right" /></div>
                      </div>


                      <div className="absolute inset-0 z-15 pointer-events-none">

                        {/* 1. Thẻ Báo Hỷ Tư Gia */}
                        <motion.div
                          initial={false}
                          animate={
                            isBifoldOpen
                              ? {
                                  x: hoveredEnvelopeCard === 'ceremony' ? -98 : -116,
                                  y: hoveredEnvelopeCard === 'ceremony' ? -116 : -70,
                                  rotate: hoveredEnvelopeCard === 'ceremony' ? 0 : -6.5,
                                  scale: hoveredEnvelopeCard === 'ceremony' ? 1.06 : (hoveredEnvelopeCard ? 0.88 : 0.91),
                                  opacity: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'ceremony' ? 0.6 : 1,
                                  filter: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'ceremony' ? 'brightness(0.75) blur(0.4px)' : 'brightness(1) blur(0px)',
                                  zIndex: hoveredEnvelopeCard === 'ceremony' ? 50 : 12,
                                  pointerEvents: 'auto',
                                }
                              : {
                                  x: 0,
                                  y: 80,
                                  rotate: 0,
                                  scale: 0.75,
                                  opacity: 0,
                                  zIndex: 12,
                                  pointerEvents: 'none',
                                }
                          }
                          transition={{
                            duration: 0.5,
                            ease: [0.25, 1, 0.5, 1],
                          }}
                          onMouseEnter={() => setHoveredEnvelopeCard('ceremony')}
                          onMouseLeave={() => setHoveredEnvelopeCard(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedCard('ceremony');
                          }}
                          className={`absolute w-[175px] sm:w-[200px] aspect-[350/495] bottom-3 left-1/2 -ml-[87px] sm:-ml-[100px] cursor-pointer st1558-card-wrapper group transition-all duration-300 ${
                            hoveredEnvelopeCard === 'ceremony' ? 'is-active' : ''
                          }`}
                        >
                          <WeddingCeremonyCard data={currentData} isCompact={true} />
                          <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border shadow backdrop-blur-sm transition-all ${hoveredEnvelopeCard === 'ceremony' ? 'bg-invitation-paper text-invitation-accent border-invitation-edge' : 'bg-invitation-accent/90 text-invitation-on-accent border-invitation-edge'}`}>
                              Báo Hỷ ↗
                            </span>
                          </div>
                        </motion.div>


                        {/* 2. Bìa Nghệ Thuật / Monogram */}
                        <motion.div
                          initial={false}
                          animate={
                            isBifoldOpen
                              ? {
                                  x: hoveredEnvelopeCard === 'monogram' ? -60 : -70,
                                  y: hoveredEnvelopeCard === 'monogram' ? -116 : -80,
                                  rotate: hoveredEnvelopeCard === 'monogram' ? 0 : -3.8,
                                  scale: hoveredEnvelopeCard === 'monogram' ? 1.06 : (hoveredEnvelopeCard ? 0.90 : 0.94),
                                  opacity: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'monogram' ? 0.6 : 1,
                                  filter: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'monogram' ? 'brightness(0.75) blur(0.4px)' : 'brightness(1) blur(0px)',
                                  zIndex: hoveredEnvelopeCard === 'monogram' ? 50 : 14,
                                  pointerEvents: 'auto',
                                }
                              : {
                                  x: 0,
                                  y: 80,
                                  rotate: 0,
                                  scale: 0.75,
                                  opacity: 0,
                                  zIndex: 14,
                                  pointerEvents: 'none',
                                }
                          }
                          transition={{
                            duration: 0.5,
                            ease: [0.25, 1, 0.5, 1],
                          }}
                          onMouseEnter={() => setHoveredEnvelopeCard('monogram')}
                          onMouseLeave={() => setHoveredEnvelopeCard(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedCard('monogram');
                          }}
                          className={`absolute w-[185px] sm:w-[215px] aspect-[350/495] bottom-3 left-1/2 -ml-[92px] sm:-ml-[107px] cursor-pointer st1558-card-wrapper group transition-all duration-300 ${
                            hoveredEnvelopeCard === 'monogram' ? 'is-active' : ''
                          }`}
                        >
                          <WeddingMonogramCard data={currentData} isCompact={true} />
                          <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border shadow backdrop-blur-sm transition-all ${hoveredEnvelopeCard === 'monogram' ? 'bg-invitation-paper text-invitation-accent border-invitation-edge' : 'bg-invitation-accent/90 text-invitation-on-accent border-invitation-edge'}`}>
                              Monogram ↗
                            </span>
                          </div>
                        </motion.div>


                        {/* 3. Lịch Trình Tiệc Cưới */}
                        <motion.div
                          initial={false}
                          animate={
                            isBifoldOpen
                              ? {
                                  x: hoveredEnvelopeCard === 'timeline' ? -20 : -24,
                                  y: hoveredEnvelopeCard === 'timeline' ? -116 : -88,
                                  rotate: hoveredEnvelopeCard === 'timeline' ? 0 : -1.2,
                                  scale: hoveredEnvelopeCard === 'timeline' ? 1.06 : (hoveredEnvelopeCard ? 0.92 : 0.96),
                                  opacity: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'timeline' ? 0.65 : 1,
                                  filter: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'timeline' ? 'brightness(0.78) blur(0.4px)' : 'brightness(1) blur(0px)',
                                  zIndex: hoveredEnvelopeCard === 'timeline' ? 50 : 16,
                                  pointerEvents: 'auto',
                                }
                              : {
                                  x: 0,
                                  y: 80,
                                  rotate: 0,
                                  scale: 0.75,
                                  opacity: 0,
                                  zIndex: 16,
                                  pointerEvents: 'none',
                                }
                          }
                          transition={{
                            duration: 0.5,
                            ease: [0.25, 1, 0.5, 1],
                          }}
                          onMouseEnter={() => setHoveredEnvelopeCard('timeline')}
                          onMouseLeave={() => setHoveredEnvelopeCard(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedCard('timeline');
                          }}
                          className={`absolute w-[200px] sm:w-[230px] aspect-[350/495] bottom-3 left-1/2 -ml-[100px] sm:-ml-[115px] cursor-pointer st1558-card-wrapper group transition-all duration-300 ${
                            hoveredEnvelopeCard === 'timeline' ? 'is-active' : ''
                          }`}
                        >
                          <WeddingTimelineCard data={currentData} isCompact={true} />
                          <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border shadow backdrop-blur-sm transition-all ${hoveredEnvelopeCard === 'timeline' ? 'bg-invitation-paper text-invitation-accent border-invitation-edge' : 'bg-invitation-accent/90 text-invitation-on-accent border-invitation-edge'}`}>
                              Lịch Trình ↗
                            </span>
                          </div>
                        </motion.div>


                        {/* 4. Thẻ Mời Tiệc Cưới (Main Hero) */}
                        <motion.div
                          initial={false}
                          animate={
                            isBifoldOpen
                              ? {
                                  x: hoveredEnvelopeCard === 'reception' ? 16 : 22,
                                  y: hoveredEnvelopeCard === 'reception' ? -116 : -94,
                                  rotate: hoveredEnvelopeCard === 'reception' ? 0 : 1.2,
                                  scale: hoveredEnvelopeCard === 'reception' ? 1.06 : (hoveredEnvelopeCard ? 0.95 : 1.0),
                                  opacity: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'reception' ? 0.75 : 1,
                                  filter: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'reception' ? 'brightness(0.85)' : 'brightness(1)',
                                  zIndex: hoveredEnvelopeCard === 'reception' ? 50 : 18,
                                  pointerEvents: 'auto',
                                }
                              : {
                                  x: 0,
                                  y: 80,
                                  rotate: 0,
                                  scale: 0.85,
                                  opacity: 0,
                                  zIndex: 18,
                                  pointerEvents: 'none',
                                }
                          }
                          transition={{
                            duration: 0.5,
                            ease: [0.25, 1, 0.5, 1],
                          }}
                          onMouseEnter={() => setHoveredEnvelopeCard('reception')}
                          onMouseLeave={() => setHoveredEnvelopeCard(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedCard('reception');
                          }}
                          className={`absolute w-[210px] sm:w-[240px] aspect-[350/495] bottom-3 left-1/2 -ml-[105px] sm:-ml-[120px] cursor-pointer st1558-card-wrapper group transition-all duration-300 ${
                            hoveredEnvelopeCard === 'reception' ? 'is-active' : ''
                          }`}
                        >
                          <WeddingReceptionCard
                            data={currentData}
                            guestName={guestName}
                            onOpenRsvp={onOpenRsvp}
                            isCompact={true}
                          />
                          <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
                            <span className={`px-2.5 py-0.5 rounded-full text-[8.5px] sm:text-[9.5px] font-bold border shadow-lg transition-all ${hoveredEnvelopeCard === 'reception' ? 'bg-invitation-paper text-invitation-accent border-invitation-edge' : 'bg-invitation-accent text-invitation-on-accent border-invitation-accent'}`}>
                              ✦ Mời Tiệc ✦ ↗
                            </span>
                          </div>
                        </motion.div>


                        {/* 5. Thẻ Dress Code & Hướng Dẫn */}
                        <motion.div
                          initial={false}
                          animate={
                            isBifoldOpen
                              ? {
                                  x: hoveredEnvelopeCard === 'guide' ? 58 : 68,
                                  y: hoveredEnvelopeCard === 'guide' ? -116 : -82,
                                  rotate: hoveredEnvelopeCard === 'guide' ? 0 : 3.8,
                                  scale: hoveredEnvelopeCard === 'guide' ? 1.06 : (hoveredEnvelopeCard ? 0.90 : 0.94),
                                  opacity: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'guide' ? 0.6 : 1,
                                  filter: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'guide' ? 'brightness(0.75) blur(0.4px)' : 'brightness(1) blur(0px)',
                                  zIndex: hoveredEnvelopeCard === 'guide' ? 50 : 15,
                                  pointerEvents: 'auto',
                                }
                              : {
                                  x: 0,
                                  y: 80,
                                  rotate: 0,
                                  scale: 0.75,
                                  opacity: 0,
                                  zIndex: 15,
                                  pointerEvents: 'none',
                                }
                          }
                          transition={{
                            duration: 0.5,
                            ease: [0.25, 1, 0.5, 1],
                          }}
                          onMouseEnter={() => setHoveredEnvelopeCard('guide')}
                          onMouseLeave={() => setHoveredEnvelopeCard(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedCard('guide');
                          }}
                          className={`absolute w-[185px] sm:w-[215px] aspect-[350/495] bottom-3 left-1/2 -ml-[92px] sm:-ml-[107px] cursor-pointer st1558-card-wrapper group transition-all duration-300 ${
                            hoveredEnvelopeCard === 'guide' ? 'is-active' : ''
                          }`}
                        >
                          <WeddingGuideCard data={currentData} onOpenRsvp={onOpenRsvp} isCompact={true} />
                          <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border shadow backdrop-blur-sm transition-all ${hoveredEnvelopeCard === 'guide' ? 'bg-invitation-paper text-invitation-accent border-invitation-edge' : 'bg-invitation-accent/90 text-invitation-on-accent border-invitation-edge'}`}>
                              Dress Code ↗
                            </span>
                          </div>
                        </motion.div>


                        {/* 6. Thiệp Cảm Ơn */}
                        <motion.div
                          initial={false}
                          animate={
                            isBifoldOpen
                              ? {
                                  x: hoveredEnvelopeCard === 'thankyou' ? 98 : 116,
                                  y: hoveredEnvelopeCard === 'thankyou' ? -116 : -72,
                                  rotate: hoveredEnvelopeCard === 'thankyou' ? 0 : 6.5,
                                  scale: hoveredEnvelopeCard === 'thankyou' ? 1.06 : (hoveredEnvelopeCard ? 0.88 : 0.91),
                                  opacity: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'thankyou' ? 0.6 : 1,
                                  filter: hoveredEnvelopeCard && hoveredEnvelopeCard !== 'thankyou' ? 'brightness(0.75) blur(0.4px)' : 'brightness(1) blur(0px)',
                                  zIndex: hoveredEnvelopeCard === 'thankyou' ? 50 : 13,
                                  pointerEvents: 'auto',
                                }
                              : {
                                  x: 0,
                                  y: 80,
                                  rotate: 0,
                                  scale: 0.75,
                                  opacity: 0,
                                  zIndex: 13,
                                  pointerEvents: 'none',
                                }
                          }
                          transition={{
                            duration: 0.5,
                            ease: [0.25, 1, 0.5, 1],
                          }}
                          onMouseEnter={() => setHoveredEnvelopeCard('thankyou')}
                          onMouseLeave={() => setHoveredEnvelopeCard(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setFocusedCard('thankyou');
                          }}
                          className={`absolute w-[175px] sm:w-[200px] aspect-[350/495] bottom-3 left-1/2 -ml-[87px] sm:-ml-[100px] cursor-pointer st1558-card-wrapper group transition-all duration-300 ${
                            hoveredEnvelopeCard === 'thankyou' ? 'is-active' : ''
                          }`}
                        >
                          <WeddingThankYouCard isCompact={true} />
                          <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold border shadow transition-all ${hoveredEnvelopeCard === 'thankyou' ? 'bg-invitation-paper text-invitation-accent border-invitation-edge' : 'bg-invitation-accent/90 text-invitation-on-accent border-invitation-edge'}`}>
                              Cảm Ơn ↗
                            </span>
                          </div>
                        </motion.div>


                        <div className="absolute inset-x-8 sm:inset-x-14 bottom-3 h-5 bg-gradient-to-r from-transparent via-invitation-accent/85 to-transparent border-t border-invitation-accent pointer-events-none z-19 rounded-full filter drop-shadow-md flex items-center justify-center">
                          <span className="text-[7px] font-serif uppercase tracking-[0.3em] text-[#8B0000]/70 hidden sm:inline">
                            · Royal Wedding Suite @ST 1558 ·
                          </span>
                        </div>
                      </div>


                      <motion.div
                        style={{
                          transformOrigin: 'top center',
                          transformStyle: 'preserve-3d',
                          WebkitTransformStyle: 'preserve-3d',
                        }}
                        animate={{
                          rotateX: isBifoldOpen ? -180 : 0,
                          zIndex: isBifoldOpen ? 10 : 35,
                        }}
                        transition={{
                          duration: 0.85,
                          ease: [0.35, 0, 0.2, 1],
                          zIndex: { delay: isBifoldOpen ? 0.35 : 0 },
                        }}
                        className="absolute top-0 inset-x-0 h-[46%] pointer-events-none"
                      >

                        <div
                          style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                          }}
                          className="absolute inset-0 filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.7)]"
                        >
                          <svg viewBox="0 0 500 230" className="w-full h-full" preserveAspectRatio="none">
                            <defs>
                              <linearGradient id="flapBurgundyGradOuter" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#8B0000" />
                                <stop offset="60%" stopColor="#8B0000" />
                                <stop offset="100%" stopColor="#8B0000" />
                              </linearGradient>
                              <filter id="laceShadowOuter" x="-10%" y="-10%" width="120%" height="130%">
                                <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.4" />
                              </filter>
                            </defs>


                            <path
                              d="M 24 0 L 476 0 Q 500 0, 500 24 Q 488 40, 469 47 Q 456 63, 438 70 Q 425 85, 406 92 Q 394 108, 375 115 Q 363 131, 344 138 Q 331 153, 313 160 Q 300 176, 281 183 Q 269 199, 250 216 Q 231 199, 219 183 Q 200 176, 187 160 Q 169 153, 156 138 Q 138 131, 125 115 Q 106 108, 94 92 Q 75 85, 62 70 Q 44 63, 31 47 Q 12 40, 0 24 Q 0 0, 24 0 Z"
                              fill="#FFFFFF"
                              filter="url(#laceShadowOuter)"
                            />


                            <g fill="var(--invitation-accent, #8B0000)" opacity="0.6">
                              <circle cx="482" cy="44" r="2.2" />
                              <circle cx="452" cy="67" r="2.2" />
                              <circle cx="420" cy="89" r="2.2" />
                              <circle cx="388" cy="112" r="2.2" />
                              <circle cx="356" cy="135" r="2.2" />
                              <circle cx="325" cy="157" r="2.2" />
                              <circle cx="294" cy="180" r="2.2" />
                              <circle cx="263" cy="204" r="2.2" />
                              <circle cx="237" cy="204" r="2.2" />
                              <circle cx="206" cy="180" r="2.2" />
                              <circle cx="175" cy="157" r="2.2" />
                              <circle cx="144" cy="135" r="2.2" />
                              <circle cx="112" cy="112" r="2.2" />
                              <circle cx="80" cy="89" r="2.2" />
                              <circle cx="48" cy="67" r="2.2" />
                              <circle cx="18" cy="44" r="2.2" />
                            </g>


                            <path
                              d="M 24 0 L 476 0 Q 500 0, 500 24 Q 488 40, 471 46 Q 458 62, 440 68 Q 427 84, 408 90 Q 396 106, 377 113 Q 365 129, 346 136 Q 333 151, 315 158 Q 302 174, 283 181 Q 271 197, 250 208 Q 229 197, 217 181 Q 198 174, 185 158 Q 167 151, 154 136 Q 135 129, 123 113 Q 104 106, 92 90 Q 73 84, 60 68 Q 42 62, 29 46 Q 12 40, 0 24 Q 0 0, 24 0 Z"
                              fill="url(#flapBurgundyGradOuter)"
                            />


                            <path
                              d="M 26 2 L 474 2 Q 494 2, 494 24 Q 482 40, 465 46 Q 453 61, 435 68 Q 422 83, 404 89 Q 392 104, 373 111 Q 361 127, 342 134 Q 329 149, 311 156 Q 298 171, 279 178 Q 268 193, 250 203 Q 232 193, 221 178 Q 202 171, 189 156 Q 171 149, 158 134 Q 139 127, 127 111 Q 108 104, 96 89 Q 78 83, 65 68 Q 47 61, 35 46 Q 18 40, 6 24 Q 6 2, 26 2 Z"
                              fill="none"
                              stroke="var(--invitation-accent, #8B0000)"
                              strokeWidth="1.2"
                              strokeOpacity="0.8"
                            />
                          </svg>


                          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[20%] pointer-events-auto">
                            <RoyalWaxSeal isOpen={isBifoldOpen} />
                          </div>
                        </div>


                        <div
                          style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'rotateX(180deg)',
                          }}
                          className="absolute inset-0 flex items-end justify-center"
                        >
                          <ScallopedFlapLining logoColor="gold" pointing="up" />
                        </div>
                      </motion.div>


                      <div
                        style={{
                          background: 'linear-gradient(160deg, var(--invitation-accent, #8B0000) 0%, var(--invitation-accent, #8B0000) 55%, var(--invitation-accent, #8B0000) 100%)',
                          clipPath: 'polygon(0% 100%, 0% 18%, 50% 32%, 100% 18%, 100% 100%)',
                        }}
                        onMouseEnter={() => setHoveredEnvelopeCard(null)}
                        onMouseMove={() => {
                          if (hoveredEnvelopeCard) setHoveredEnvelopeCard(null);
                        }}
                        className="absolute inset-0 rounded-2xl sm:rounded-3xl shadow-[0_-8px_25px_rgba(0,0,0,0.55)] flex flex-col justify-end items-center pb-3 sm:pb-5 px-3 sm:px-4 text-center z-20 overflow-hidden pointer-events-auto"
                      >

                        <div className="absolute -left-4 -bottom-4 w-36 h-36 sm:w-44 sm:h-44 pointer-events-none opacity-30">
                          <MagnoliaLineArt className="w-full h-full" color="#FFFFFF" />
                        </div>


                        <div className="absolute inset-x-3 bottom-3 top-[36%] rounded-b-2xl border-x border-b border-invitation-accent/20 pointer-events-none" />


                        <div className="relative z-10 w-full max-w-sm flex flex-col items-center">

                          <h3 className="font-serif font-bold text-base sm:text-xl md:text-2xl text-[#FFFFFF] tracking-wider uppercase filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] leading-tight">
                            {currentData.groom.fullName} & {currentData.bride.fullName}
                          </h3>


                          <div className="flex items-center justify-center gap-2 mt-1">
                            <div className="w-6 sm:w-10 h-[0.5px] bg-invitation-paper/40" />
                            <span className="font-serif text-[10px] sm:text-xs text-[#FFFFFF]/80 tracking-[0.25em] uppercase">
                              {currentData.wedding.dateCompact || '28 . 12 . 2025'}
                            </span>
                            <div className="w-6 sm:w-10 h-[0.5px] bg-invitation-paper/40" />
                          </div>


                          <div className="mt-1.5 pt-1.5 border-t border-invitation-accent/25 w-full flex flex-wrap items-center justify-center gap-1.5">
                            <span className="text-[9px] sm:text-[10px] text-[#FFFFFF]/80 uppercase font-serif tracking-[0.18em]">
                              TRÂN TRỌNG KÍNH MỜI:
                            </span>
                            <span className="text-xs sm:text-sm font-serif font-bold text-white border-b border-invitation-accent/50 pb-0.5 tracking-wide">
                              {guestName || 'Quý Khách & Người Thương'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>


                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0 rounded-2xl sm:rounded-3xl shadow-[0_25px_60px_-10px_rgba(0,0,0,0.9),0_0_30px_rgba(107,17,31,0.4)] overflow-hidden select-none cursor-pointer"
                      onClick={() => setEnvelopeSide('back')}
                    >
                      <WeddingEnvelopeCoverPage data={currentData} guestName={guestName} isCompact={false} />


                      <div className="absolute top-3 left-3 z-20">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEnvelopeSide('back');
                          }}
                          className="px-2.5 py-1 rounded-full bg-invitation-shade/50 hover:bg-invitation-shade/75 text-[#FFFFFF] border border-invitation-accent/30 text-[9px] sm:text-[10px] font-medium backdrop-blur-md transition-all shadow-md flex items-center gap-1 cursor-pointer hover:scale-105 active:scale-95"
                        >
                          <RotateCcw size={10} />
                          <span>Lật nắp sau ↺</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </div>


                {isBifoldOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.4 }}
                    className="mt-6 w-full max-w-xl flex flex-col items-center px-2"
                  >
                    <p className="text-[10px] sm:text-xs text-[#8B0000] font-serif mb-2 tracking-wider uppercase text-center flex items-center gap-1.5">
                      <span>✦</span>
                      <span>Toàn bộ 6 thẻ thiệp — Chạm để phóng to xem chi tiết</span>
                      <span>✦</span>
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 sm:gap-2.5 w-full">
                      {/* 1. Báo Hỷ */}
                      <button
                        onClick={() => setFocusedCard('ceremony')}
                        className="flex flex-col items-center p-2 rounded-xl bg-invitation-paper/95 hover:bg-invitation-paper text-[#2A080E] border border-invitation-accent shadow-md transition-all hover:scale-105 active:scale-95 text-center group cursor-pointer"
                      >
                        <span className="text-sm">💒</span>
                        <span className="text-[11px] font-serif font-bold text-[#8B0000] mt-0.5">Báo Hỷ</span>
                        <span className="text-[9px] text-[#555] line-clamp-1">Hôn Lễ Tư Gia</span>
                      </button>

                      {/* 2. Monogram */}
                      <button
                        onClick={() => setFocusedCard('monogram')}
                        className="flex flex-col items-center p-2 rounded-xl bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent border border-invitation-edge shadow-md transition-all hover:scale-105 active:scale-95 text-center group cursor-pointer"
                      >
                        <span className="text-sm">🎨</span>
                        <span className="text-[11px] font-serif font-bold text-[#FFFFFF] mt-0.5">Bìa Nghệ Thuật</span>
                        <span className="text-[9px] text-white/70 line-clamp-1">Monogram Đôi</span>
                      </button>

                      {/* 3. Lịch Trình */}
                      <button
                        onClick={() => setFocusedCard('timeline')}
                        className="flex flex-col items-center p-2 rounded-xl bg-invitation-paper/95 hover:bg-invitation-paper text-[#2A080E] border border-invitation-accent shadow-md transition-all hover:scale-105 active:scale-95 text-center group cursor-pointer"
                      >
                        <span className="text-sm">⏱️</span>
                        <span className="text-[11px] font-serif font-bold text-[#8B0000] mt-0.5">Lịch Trình</span>
                        <span className="text-[9px] text-[#555] line-clamp-1">Timeline Hôn Lễ</span>
                      </button>

                      {/* 4. Tiệc Cưới */}
                      <button
                        onClick={() => setFocusedCard('reception')}
                        className="flex flex-col items-center p-2 rounded-xl bg-invitation-paper/95 hover:bg-invitation-paper text-[#8B0000] border border-invitation-accent shadow-md transition-all hover:scale-105 active:scale-95 text-center group cursor-pointer"
                      >
                        <span className="text-sm">🥂</span>
                        <span className="text-[11px] font-serif font-bold mt-0.5">Mời Tiệc</span>
                        <span className="text-[9px] text-[#555] line-clamp-1">{currentData.wedding.venueName}</span>
                      </button>

                      {/* 5. Dress Code */}
                      <button
                        onClick={() => setFocusedCard('guide')}
                        className="flex flex-col items-center p-2 rounded-xl bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent border border-invitation-edge shadow-md transition-all hover:scale-105 active:scale-95 text-center group cursor-pointer"
                      >
                        <span className="text-sm">👗</span>
                        <span className="text-[11px] font-serif font-bold text-[#FFFFFF] mt-0.5">Dress Code</span>
                        <span className="text-[9px] text-white/70 line-clamp-1">Hướng Dẫn & RSVP</span>
                      </button>

                      {/* 6. Cảm Ơn */}
                      <button
                        onClick={() => setFocusedCard('thankyou')}
                        className="flex flex-col items-center p-2 rounded-xl bg-invitation-paper/95 hover:bg-invitation-paper text-[#8B0000] border border-invitation-accent shadow-md transition-all hover:scale-105 active:scale-95 text-center group cursor-pointer"
                      >
                        <span className="text-sm">💌</span>
                        <span className="text-[11px] font-serif font-bold mt-0.5">Cảm Ơn</span>
                        <span className="text-[9px] text-[#555] line-clamp-1">Thank You Card</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}


            {viewMode === 'flatlay' && (
              <motion.div
                key="flatlay"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className="w-full my-0 pt-1 pb-4"
              >
                <div className="relative rounded-2xl bg-invitation-shade p-3 sm:p-5 border border-invitation-accent shadow-2xl">

                  <div className="flex flex-wrap items-center justify-between border-b border-invitation-accent/15 pb-3 mb-4 gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-invitation-accent text-[#1a1a1a] text-[10px] sm:text-xs font-black tracking-wider shadow">
                        @ST 1594
                      </span>
                      <span className="text-xs sm:text-sm font-serif font-bold text-[#FFFFFF] tracking-wide">
                        TRỌN BỘ 6 MẢNH THIỆP CƯỚI CHUẨN MẪU THỰC TẾ
                      </span>
                    </div>
                    <span className="text-[10px] text-white/60 font-sans">
                      Chạm vào bất kỳ thẻ nào để phóng to xem chi tiết & xác nhận tham dự
                    </span>
                  </div>


                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">

                    <div
                      onClick={() => setFocusedCard('ceremony')}
                      className="group relative rounded-2xl bg-invitation-accent border border-invitation-accent p-3 flex flex-col justify-between shadow-xl hover:border-invitation-accent hover:shadow-[0_12px_28px_rgba(139,0,0,0.2)] transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-invitation-accent/10 text-[10px]">
                        <span className="font-bold text-[#8B0000] tracking-widest">01 · BÁO HỶ TƯ GIA</span>
                        <span className="text-white/60 group-hover:text-white">Lễ Thành Hôn 2 Họ</span>
                      </div>
                      <div className="my-2.5 aspect-[350/495] rounded-2xl overflow-hidden shadow-md">
                        <WeddingCeremonyCard data={currentData} isCompact={true} />
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[10px] text-white/70 border-t border-invitation-accent/10">
                        <span>Hôn lễ tại {currentData.wedding.ceremonyLocation}</span>
                        <span className="text-[#8B0000] font-semibold group-hover:underline">Phóng to ↗</span>
                      </div>
                    </div>


                    <div
                      onClick={() => setFocusedCard('monogram')}
                      className="group relative rounded-2xl bg-invitation-accent border border-invitation-accent p-3 flex flex-col justify-between shadow-xl hover:border-invitation-accent hover:shadow-[0_12px_28px_rgba(139,0,0,0.2)] transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-invitation-accent/10 text-[10px]">
                        <span className="font-bold text-[#8B0000] tracking-widest">02 · BÌA NGHỆ THUẬT</span>
                        <span className="text-white/60 group-hover:text-white">Monogram & Hoa Tulip</span>
                      </div>
                      <div className="my-2.5 aspect-[350/495] rounded-2xl overflow-hidden shadow-md">
                        <WeddingMonogramCard data={currentData} isCompact={true} />
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[10px] text-white/70 border-t border-invitation-accent/10">
                        <span>Monogram tên cô dâu & chú rể</span>
                        <span className="text-[#8B0000] font-semibold group-hover:underline">Phóng to ↗</span>
                      </div>
                    </div>


                    <div
                      onClick={() => setFocusedCard('timeline')}
                      className="group relative rounded-2xl bg-invitation-accent border border-invitation-accent p-3 flex flex-col justify-between shadow-xl hover:border-invitation-accent hover:shadow-[0_12px_28px_rgba(139,0,0,0.2)] transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-invitation-accent/10 text-[10px]">
                        <span className="font-bold text-[#8B0000] tracking-widest">03 · LỊCH TRÌNH TIỆC</span>
                        <span className="text-white/60 group-hover:text-white">Wedding Timeline</span>
                      </div>
                      <div className="my-2.5 aspect-[350/495] rounded-2xl overflow-hidden shadow-md">
                        <WeddingTimelineCard data={currentData} isCompact={true} />
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[10px] text-white/70 border-t border-invitation-accent/10">
                        <span>Chương trình chi tiết hôn lễ</span>
                        <span className="text-[#8B0000] font-semibold group-hover:underline">Phóng to ↗</span>
                      </div>
                    </div>


                    <div
                      onClick={() => setFocusedCard('reception')}
                      className="group relative rounded-2xl bg-invitation-accent border border-invitation-accent p-3 flex flex-col justify-between shadow-xl hover:border-invitation-accent hover:shadow-[0_12px_28px_rgba(139,0,0,0.2)] transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-invitation-accent/10 text-[10px]">
                        <span className="font-bold text-[#8B0000] tracking-widest">04 · THẺ MỜI TIỆC CHÍNH</span>
                        <span className="text-white/60 group-hover:text-white">Địa điểm & Giờ dự tiệc</span>
                      </div>
                      <div className="my-2.5 aspect-[350/495] rounded-2xl overflow-hidden shadow-md">
                        <WeddingReceptionCard data={currentData} guestName={guestName} isCompact={true} />
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[10px] text-white/70 border-t border-invitation-accent/10">
                        <span>Thiệp đỏ burgundy mạ vàng</span>
                        <span className="text-[#8B0000] font-semibold group-hover:underline">Phóng to ↗</span>
                      </div>
                    </div>


                    <div
                      onClick={() => setFocusedCard('guide')}
                      className="group relative rounded-2xl bg-invitation-accent border border-invitation-accent p-3 flex flex-col justify-between shadow-xl hover:border-invitation-accent hover:shadow-[0_12px_28px_rgba(139,0,0,0.2)] transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-invitation-accent/10 text-[10px]">
                        <span className="font-bold text-[#8B0000] tracking-widest">05 · HƯỚNG DẪN & DRESS CODE</span>
                        <span className="text-white/60 group-hover:text-white">Dress Code & Lưu Ý</span>
                      </div>
                      <div className="my-2.5 aspect-[350/495] rounded-2xl overflow-hidden shadow-md">
                        <WeddingGuideCard data={currentData} onOpenRsvp={onOpenRsvp} isCompact={true} />
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[10px] text-white/70 border-t border-invitation-accent/10">
                        <span>Màu trang phục & chỉ dẫn</span>
                        <span className="text-[#8B0000] font-semibold group-hover:underline">Phóng to ↗</span>
                      </div>
                    </div>


                    <div
                      onClick={() => setFocusedCard('thankyou')}
                      className="group relative rounded-2xl bg-invitation-accent border border-invitation-accent p-3 flex flex-col justify-between shadow-xl hover:border-invitation-accent hover:shadow-[0_12px_28px_rgba(139,0,0,0.2)] transition-all cursor-pointer hover:scale-[1.01]"
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-invitation-accent/10 text-[10px]">
                        <span className="font-bold text-[#8B0000] tracking-widest">06 · THIỆP CẢM ƠN</span>
                        <span className="text-white/60 group-hover:text-white">Thank you & Hoa Tulip</span>
                      </div>
                      <div className="my-2.5 aspect-[350/495] rounded-2xl overflow-hidden shadow-md">
                        <WeddingThankYouCard isCompact={true} />
                      </div>
                      <div className="pt-1.5 flex items-center justify-between text-[10px] text-white/70 border-t border-invitation-accent/10">
                        <span>Lời tri ân chân thành</span>
                        <span className="text-[#8B0000] font-semibold group-hover:underline">Phóng to ↗</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>

          {/* Tạm ẩn tải PNG/PDF.
          <div className="st1594-export-controls" aria-busy={isExporting}>
            <div>
              <p>Tải bộ 6 thẻ · 300 DPI</p>
              <small>Thẻ dọc 14 × 19,8 cm · Vỏ bì thư 22 × 15,2 cm · In 100%</small>
              <small>RGB · Chưa có tràn lề / đường bế</small>
            </div>
            <div className="st1594-export-actions">
              <button type="button" disabled={isExporting} onClick={() => handleExportCards('png')}>Tải 6 PNG (.zip)</button>
              <button type="button" disabled={isExporting} onClick={() => handleExportCards('pdf')}>Tải PDF để in</button>
            </div>
            <p className="st1594-export-status" role="status">{exportStatus}</p>
            {exportError && <p className="st1594-export-error" role="alert">{exportError}</p>}
          </div>
          */}


          <div className="hidden pt-2.5 border-t border-invitation-accent flex-wrap items-center justify-between gap-2 text-xs shrink-0 px-1">
            <div className="flex items-center gap-1.5 text-white/70 text-[11px]">
              <span>Kính gửi:</span>
              {isEditingGuest ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="bg-invitation-shade/50 border border-invitation-accent rounded-md px-2 py-0.5 text-white text-xs outline-none focus:border-invitation-accent max-w-[150px]"
                    placeholder="Nhập tên khách..."
                    autoFocus
                  />
                  <button onClick={() => setIsEditingGuest(false)} className="px-2 py-0.5 bg-invitation-accent text-invitation-on-accent rounded font-bold text-[10px]">Lưu</button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditingGuest(true)}
                  className="text-[#8B0000] font-semibold underline underline-offset-2 hover:text-white transition-colors"
                  title="Bấm để sửa tên khách mời"
                >
                  {guestName} ✎
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleBifold}
                className="px-3.5 py-1.5 rounded-full bg-invitation-paper/10 hover:bg-invitation-paper/20 text-white text-[11px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>
                  {viewMode === 'bifold'
                    ? (bookSpread > 0 ? 'Đóng Bìa Sách ↺' : 'Mở Sách Thiệp Ra ✦')
                    : (isBifoldOpen ? 'Gập Thiệp Vào' : 'Gập Mở Thiệp Ra')}
                </span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  if (onOpenRsvp) onOpenRsvp();
                }}
                className="px-4 py-1.5 rounded-full bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent text-[11px] font-bold tracking-wider uppercase transition-colors shadow flex items-center gap-1.5 border border-invitation-accent cursor-pointer"
              >
                <Heart size={12} fill="currentColor" className="text-[#8B0000]" />
                <span>Xác Nhận Tham Dự (RSVP)</span>
              </button>
            </div>
          </div>


          <AnimatePresence>
            {focusedCard && (
              <motion.div
                initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                animate={{ opacity: 1, backdropFilter: 'blur(12px)' }}
                exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                transition={{ duration: 0.3 }}
                onClick={() => setFocusedCard(null)}
                className="absolute inset-0 z-50 bg-invitation-shade/85 p-3 sm:p-6 flex flex-col items-center justify-between overflow-hidden"
              >

                <button
                  onClick={() => setFocusedCard(null)}
                  className="absolute top-3 right-3 sm:top-4 sm:right-4 text-white/80 hover:text-white bg-invitation-paper/10 hover:bg-invitation-paper/20 p-2 rounded-full transition-all z-50 cursor-pointer hover:rotate-90 shadow"
                  aria-label="Đóng xem to"
                  title="Đóng (Phím Esc)"
                >
                  <X size={20} />
                </button>


                <button
                  onClick={(e) => { e.stopPropagation(); handlePrevCard(); }}
                  className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-50 p-2 sm:p-2.5 rounded-full bg-invitation-shade/60 hover:bg-invitation-shade/80 border border-invitation-accent/25 text-white/80 hover:text-white transition-all hover:scale-110 active:scale-95 cursor-pointer shadow-xl backdrop-blur-sm"
                  aria-label="Thẻ trước"
                  title="Thẻ trước (Phím ←)"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleNextCard(); }}
                  className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-50 p-2 sm:p-2.5 rounded-full bg-invitation-shade/60 hover:bg-invitation-shade/80 border border-invitation-accent/25 text-white/80 hover:text-white transition-all hover:scale-110 active:scale-95 cursor-pointer shadow-xl backdrop-blur-sm"
                  aria-label="Thẻ kế tiếp"
                  title="Thẻ kế tiếp (Phím →)"
                >
                  <ChevronRight size={22} />
                </button>


                <div className="relative z-10 flex flex-wrap justify-center items-center gap-1 sm:gap-1.5 mb-2 bg-invitation-shade/50 p-1 rounded-full border border-invitation-accent/15 text-[9px] sm:text-xs text-white max-w-full overflow-x-auto scrollbar-none">
                  {MODAL_CARDS.map((card) => {
                    const isActive = focusedCard === card.id;
                    return (
                      <button
                        key={card.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setFocusedCard(card.id);
                        }}
                        className={`relative px-2.5 py-1 rounded-full transition-colors font-medium whitespace-nowrap cursor-pointer ${
                          isActive ? 'text-white font-bold' : 'text-white/70 hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeDialogTabPill"
                            className="absolute inset-0 bg-invitation-accent rounded-full shadow border border-invitation-accent"
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          />
                        )}
                        <span className="relative z-10">{card.label}</span>
                      </button>
                    );
                  })}
                </div>


                <div className="flex-1 w-full flex items-center justify-center py-2 overflow-y-auto scrollbar-none">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={focusedCard}
                      initial={{ opacity: 0, y: 16, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      onClick={(e) => e.stopPropagation()}
                      className="max-h-[76vh] overflow-y-auto w-full max-w-md shadow-2xl"
                    >
                      {focusedCard === 'ceremony' && (
                        <WeddingCeremonyCard data={currentData} isCompact={false} />
                      )}
                      {focusedCard === 'monogram' && (
                        <WeddingMonogramCard data={currentData} isCompact={false} />
                      )}
                      {focusedCard === 'timeline' && (
                        <WeddingTimelineCard data={currentData} isCompact={false} />
                      )}
                      {focusedCard === 'reception' && (
                        <WeddingReceptionCard
                          data={currentData}
                          guestName={guestName}
                          onOpenRsvp={() => {
                            setFocusedCard(null);
                            onClose();
                            if (onOpenRsvp) onOpenRsvp();
                          }}
                          isCompact={false}
                        />
                      )}
                      {focusedCard === 'guide' && (
                        <WeddingGuideCard
                          data={currentData}
                          onOpenRsvp={() => {
                            setFocusedCard(null);
                            onClose();
                            if (onOpenRsvp) onOpenRsvp();
                          }}
                          isCompact={false}
                        />
                      )}
                      {focusedCard === 'thankyou' && (
                        <WeddingThankYouCard isCompact={false} />
                      )}
                      {focusedCard === 'envelope_cover' && (
                        <WeddingEnvelopeCoverPage data={currentData} guestName={guestName} isCompact={false} />
                      )}
                      {focusedCard === 'lace' && (
                        <WeddingLaceFlapPage data={currentData} isCompact={false} />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>


                <div className="relative z-10 flex items-center justify-between w-full max-w-md text-[10px] text-white/60 pt-2 border-t border-invitation-accent/10 px-2">
                  <span>
                    Thẻ {MODAL_CARDS.findIndex((c) => c.id === focusedCard) + 1} / {MODAL_CARDS.length}
                  </span>
                  <span className="hidden sm:inline text-white/40">
                    Dùng phím ← → để lật thẻ · Esc để đóng
                  </span>
                  <button
                    onClick={() => setFocusedCard(null)}
                    className="text-[#8B0000] hover:underline cursor-pointer font-semibold"
                  >
                    Đóng xem to ✕
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>}
    </AnimatePresence>
  );
}
