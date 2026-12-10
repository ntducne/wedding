import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MUSIC_CONFIG } from '../config';

const ZOOM_MS = 1100;
const LIFT_MS = 800;

export function Opening({ onOpen, onDone, reducedMotion, letter, zoomTo }) {
  const [phase, setPhase] = useState('idle');
  const [flight, setFlight] = useState(null);
  const timers = useRef([]);
  const letterImage = useRef(null);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const later = (fn, ms) => timers.current.push(window.setTimeout(fn, ms));
  const zoom = async () => {
    const target = zoomTo();
    if (!letterImage.current || !target) return false;
    const image = new Image();
    image.src = letter.src;
    await image.decode().catch(() => {});
    const rect = r => ({ top: r.top, left: r.left, width: r.width, height: r.height });
    letterImage.current.closest('.cl2-envelope-component')?.classList.add('is-frozen');
    const from = letterImage.current.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!to.width) return false;
    setFlight({ style: rect(from), radius: 6 });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setPhase('zooming');
      setFlight({ style: rect(to), radius: 0, moving: true });
    }));
    later(() => setPhase('leaving'), ZOOM_MS + 32);
    later(onDone, ZOOM_MS + 532);
    return true;
  };
  const open = () => {
    if (phase !== 'idle') return;
    setPhase('opening');
    onOpen();
    if (reducedMotion) {
      later(() => setPhase('leaving'), 300);
      later(onDone, 600);
      return;
    }
    const leave = () => { setPhase('leaving'); later(onDone, 500); };
    later(() => setPhase('lifting'), 2600);
    later(async () => { if (!(await zoom())) leave(); }, 2600 + LIFT_MS);
  };
  const opened = phase !== 'idle';
  return <div className={`cl2-opening${phase === 'leaving' ? ' is-leaving' : ''}${phase === 'zooming' || (flight && phase === 'leaving') ? ' is-zooming' : ''}`}>
    {opened && <img className={`cl2-letter-flight${flight ? (flight.moving ? '' : ' is-placed') : ' is-standby'}`} src={letter.src} alt="" aria-hidden="true"
      decoding="sync" style={flight ? { ...flight.style, borderRadius: flight.radius, '--cl2-zoom-ms': `${ZOOM_MS}ms` } : undefined} />}
    <div className="cl2-opening-inner">
      <div className={`cl2-opening-title${opened ? ' is-hidden' : ''}`}>- Chạm vào thiệp để mở -</div>
      <button type="button" className="cl2-envelope-component" onClick={open} aria-label="Chạm vào thiệp để mở">
        <div className="cl2-envelope-shadow" />
        <div className={`cl2-envelope ${opened ? 'cl2-open' : 'cl2-close'}${phase === 'lifting' || flight ? ' cl2-lift' : ''}`}>
          <div className="cl2-front cl2-flap" />
          <div className="cl2-front cl2-pocket" />
          <div className="cl2-wax-seal" />
          <div className="cl2-letter"><img ref={letterImage} {...letter} alt="" /></div>
          <div className="cl2-hearts"><div className="cl2-heart a1" /><div className="cl2-heart a2" /><div className="cl2-heart a3" /></div>
        </div>
      </button>
    </div>
  </div>;
}

export function useMusic() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => audio.current?.pause(), []);
  const toggle = useCallback(() => {
    if (!audio.current) {
      audio.current = new Audio(MUSIC_CONFIG.src);
      audio.current.loop = true;
      audio.current.volume = 0.5;
    }
    if (audio.current.paused) audio.current.play().then(() => setPlaying(true), () => setPlaying(false));
    else { audio.current.pause(); setPlaying(false); }
  }, []);
  const start = useCallback(() => { if (!audio.current || audio.current.paused) toggle(); }, [toggle]);
  return { playing, toggle, start };
}
