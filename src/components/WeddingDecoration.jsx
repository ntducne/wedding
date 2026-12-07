import React from 'react';

const decorations = {
  bow: '/assets/cl2/0317409d-d715-4181-b1c8-077df030a423.png',
  couple: '/assets/cl2/story-3.png',
  champagne: '/assets/cl3/tl-champagne.png',
  gift: '/assets/cl3/ab3213d920.png',
  hearts: '/assets/cl3/de8ac4b6d9.png',
};

export default function WeddingDecoration({ kind, side = 'right' }) {
  return (
    <img
      className={`wedding-decoration wedding-decoration-${side}`}
      src={decorations[kind]}
      alt=""
      loading="lazy"
      decoding="async"
    />
  );
}
