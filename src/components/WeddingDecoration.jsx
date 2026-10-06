import React from 'react';

export default function WeddingDecoration({ kind = 'rings', side = 'right' }) {
  return (
    <div className={`wedding-decoration wedding-decoration-${side}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 24v8m-4-4h8M99 86v8m-4-4h8" opacity=".5" />
        {kind === 'rings' && <>
          <circle cx="46" cy="67" r="25" fill="#FFF1F4" />
          <circle cx="77" cy="67" r="25" fill="#FFE5EA" fillOpacity=".6" />
          <path d="m35 35 11-12 11 12-11 12-11-12Zm31 0 11-12 11 12-11 12-11-12ZM35 35h22m-11-12v24M66 35h22" />
        </>}
        {kind === 'bouquet' && <>
          <path d="m40 58 20 44 20-44M49 89l22-8M60 61v39" />
          {[ [42,45],[61,32],[80,45],[60,58] ].map(([x,y]) => <g key={x+','+y}><path d={`M${x} ${y-12}c12-12 24 6 12 12 12 12-6 24-12 12-12 12-24-6-12-12-12-12 6-24 12-12Z`} fill="#FFDCE3" /><circle cx={x} cy={y} r="4" fill="#fff" /></g>)}
          <path d="M33 67c-14-1-16-14-16-14 14-2 22 5 23 14M84 66c14-1 18-14 18-14-14-2-22 5-23 14" fill="#FFF1F4" />
          <path d="M60 87c-20-13-22 9 0 5 22 4 20-18 0-5Zm0 5-10 16m10-16 10 16" />
        </>}
        {kind === 'letter' && <>
          <path d="M22 42h76v54H22Z" fill="#FFE5EA" />
          <path d="M32 55V25h56v30" fill="#fff" />
          <path d="m22 42 38 28 38-28M22 96l26-25m50 25L72 71" />
          <path d="M60 49c-22-13-18-28-8-24 5 1 8 6 8 6s3-5 8-6c10-4 14 11-8 24Z" fill="#FFDCE3" />
        </>}
        {kind === 'glasses' && <>
          <g transform="rotate(-15 40 60)"><path d="M27 21h26v29c0 19-26 19-26 0V21Z" fill="#FFF1F4" /><path d="M28 40h24M40 64v31m-13 0h26" /></g>
          <g transform="rotate(15 80 60)"><path d="M67 21h26v29c0 19-26 19-26 0V21Z" fill="#FFE5EA" /><path d="M68 40h24M80 64v31m-13 0h26" /></g>
          <path d="M60 9v10M51 13l4 6m14-6-4 6" />
        </>}
      </svg>
    </div>
  );
}
