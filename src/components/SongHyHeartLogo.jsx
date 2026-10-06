import React from 'react';


export default function SongHyHeartLogo({
  className = 'w-10 h-10',
  color = '#BE4056',
  strokeWidth = 3.2,
  showShine = true,
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Song Hỷ Trái Tim"
    >
      <defs>
        <linearGradient id="goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F9E8B8" />
          <stop offset="35%" stopColor="#BE4056" />
          <stop offset="70%" stopColor="#963047" />
          <stop offset="100%" stopColor="#FFE5EA" />
        </linearGradient>
      </defs>

      <g stroke={color === 'gold' ? 'url(#goldFoilGrad)' : color} strokeLinecap="round" strokeLinejoin="round">



        <line x1="20" y1="18" x2="48" y2="18" strokeWidth={strokeWidth} />

        <line x1="34" y1="12" x2="34" y2="34" strokeWidth={strokeWidth} />

        <line x1="24" y1="34" x2="44" y2="34" strokeWidth={strokeWidth} />


        <rect
          x="23"
          y="40"
          width="22"
          height="14"
          rx="1"
          strokeWidth={strokeWidth}
          fill="none"
        />




        <line x1="72" y1="18" x2="100" y2="18" strokeWidth={strokeWidth} />

        <line x1="86" y1="12" x2="86" y2="34" strokeWidth={strokeWidth} />

        <line x1="76" y1="34" x2="96" y2="34" strokeWidth={strokeWidth} />


        <rect
          x="75"
          y="40"
          width="22"
          height="14"
          rx="1"
          strokeWidth={strokeWidth}
          fill="none"
        />



        <line x1="12" y1="62" x2="108" y2="62" strokeWidth={strokeWidth * 1.05} />

        <line x1="34" y1="62" x2="34" y2="69" strokeWidth={strokeWidth} />
        <line x1="86" y1="62" x2="86" y2="69" strokeWidth={strokeWidth} />



        <path
          d="M 34 76
             C 34 72, 23 68, 17 76
             C 10 85, 20 95, 34 106
             C 48 95, 58 85, 51 76
             C 45 68, 34 72, 34 76 Z"
          strokeWidth={strokeWidth}
          fill="none"
        />


        <path
          d="M 86 76
             C 86 72, 75 68, 69 76
             C 62 85, 72 95, 86 106
             C 100 95, 110 85, 103 76
             C 97 68, 86 72, 86 76 Z"
          strokeWidth={strokeWidth}
          fill="none"
        />


        <line x1="49" y1="78" x2="71" y2="78" strokeWidth={strokeWidth * 0.9} />
      </g>


      {showShine && (
        <circle cx="95" cy="18" r="1.5" fill="#FFF" opacity="0.8" />
      )}
    </svg>
  );
}
