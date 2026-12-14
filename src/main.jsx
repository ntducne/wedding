import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import './styles.css';
import CineloveV4 from './components/CineloveV4';
import { COUPLE_CONFIG, WEDDING_CONFIG, EVENTS_CONFIG } from './config';

const LoveWeddingV2 = lazy(() => import('./components/LoveWeddingV2'));
const isV2 = /^\/v2\/?$/.test(window.location.pathname);

document.title = `${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName} — Thiệp Cưới Hạnh Phúc · ${WEDDING_CONFIG.dateCompact}`;
const metaDesc = document.querySelector('meta[name="description"]');
if (metaDesc) {
  metaDesc.setAttribute('content', `Trân trọng kính mời quý khách đến dự ${isV2 ? EVENTS_CONFIG.rite.title : 'Lễ Thành Hôn'} của ${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName} · ${WEDDING_CONFIG.dateCompact} tại ${EVENTS_CONFIG.reception.locationName}`);
}

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
    {isV2 ? <Suspense fallback={null}><LoveWeddingV2 /></Suspense> : <CineloveV4 />}
  </MotionConfig>
);
