import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Navigation, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { MUSIC_CONFIG } from '../config';
import { section, title } from './loveWeddingV2Data';
import LoveWeddingV2Controls, { useV2Interactions } from './LoveWeddingV2Controls';
import LoveWeddingV2Desktop from './LoveWeddingV2Desktop';
import LoveWeddingV2Viewer from './LoveWeddingV2Viewer';
import './Cinelove.css';
import './LoveWeddingV2Fonts.css';
import './LoveWeddingV2.css';

const lunarCalendar = new Intl.DateTimeFormat('vi-VN-u-ca-chinese', {
  timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'numeric',
});
const labels = ['Ngày', 'Giờ', 'Phút', 'Giây'];
const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function TypedText({ text, options }) {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [length, setLength] = useState(0);
  useEffect(() => {
    if (!visible || reduced) return;
    const id = setInterval(() => setLength(value => {
      if (value >= text.length) clearInterval(id);
      return Math.min(value + 1, text.length);
    }), options.speed || 35);
    return () => clearInterval(id);
  }, [visible, reduced, text, options.speed]);
  return <span ref={ref} aria-label={text}><span aria-hidden="true">{reduced ? text : text.slice(0, length)}</span></span>;
}

function Calendar({ props: p }) {
  const date = new Date(`${p.date}T12:00:00`);
  const offset = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return <div className="lv2-calendar" style={{ color: p.color, background: p.bgColor, fontFamily: p.fontFamily }}>
    <div className="lv2-calendar-weekdays">{weekdays.map(day => <span key={day}>{day}</span>)}</div>
    <div className="lv2-calendar-days">
    {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
    {Array.from({ length: days }, (_, i) => {
      const day = i + 1;
      const parts = lunarCalendar.formatToParts(Date.UTC(date.getFullYear(), date.getMonth(), day));
      const lunarDay = parts.find(part => part.type === 'day').value;
      const lunar = lunarDay === '1' ? `1/${parts.find(part => part.type === 'month').value}` : lunarDay;
      return <span key={day} className={day === date.getDate() ? 'lv2-selected' : ''}>{day === date.getDate() && <Heart aria-hidden="true" />}<strong>{day}</strong><small>{lunar}</small></span>;
    })}</div>
  </div>;
}

function Countdown({ props: p }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const seconds = Math.max(0, Math.floor((p.targetDate.getTime() - now) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return <div className="lv2-countdown" style={{ color: p.color, fontFamily: p.fontFamily }}><p>{p.label}</p><div>{values.map((value, i) => <span key={labels[i]}><strong>{String(value).padStart(2, '0')}</strong><small>{labels[i]}</small></span>)}</div></div>;
}

function Gallery({ props: p, onOpen }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const dragged = useRef(false);
  const reduced = useReducedMotion();
  const carousel = p.layout === 'carousel';
  useEffect(() => {
    if (!carousel || !p.autoplay) return;
    const id = setInterval(() => { setDirection(1); setIndex(i => (i + 1) % p.images.length); }, (p.autoplayIntervalSec || 4) * 1000);
    return () => clearInterval(id);
  }, [carousel, p]);
  if (carousel) return <div className="lv2-carousel">
    <motion.button className="lv2-slide" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.6} onDragStart={() => { dragged.current = true; }} onPointerDown={() => { dragged.current = false; }} onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 50) { setDirection(info.offset.x < 0 ? 1 : -1); setIndex(i => (i + (info.offset.x < 0 ? 1 : p.images.length - 1)) % p.images.length); } }} onClick={() => { if (!dragged.current) onOpen(p.images, index); }}><AnimatePresence initial={false} custom={direction}><motion.img key={index} {...p.images[index]} custom={direction} variants={{ enter: d => ({ x: reduced ? 0 : `${d * 100}%` }), center: { x: 0 }, leave: d => ({ x: reduced ? 0 : `${d * -100}%` }) }} initial="enter" animate="center" exit="leave" transition={{ duration: reduced ? 0 : .35 }} loading="lazy" draggable={false} /></AnimatePresence></motion.button>
    <button className="lv2-prev" aria-label="Ảnh trước" onClick={() => { setDirection(-1); setIndex((index + p.images.length - 1) % p.images.length); }}><ChevronLeft /></button>
    <button className="lv2-next" aria-label="Ảnh sau" onClick={() => { setDirection(1); setIndex((index + 1) % p.images.length); }}><ChevronRight /></button>
    <div className="lv2-dots">{p.images.map((photo, i) => <button key={photo.src} aria-label={`Ảnh ${i + 1}`} aria-pressed={index === i} onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i); }} />)}</div>
  </div>;
  return <div className="lv2-polaroids">{p.images.map((photo, i) => <button key={photo.src} style={{ rotate: `${i % 2 ? 1.5 : -1.5}deg` }} onClick={() => onOpen(p.images, i)}><img {...photo} loading="lazy" decoding="async" /></button>)}</div>;
}

function MusicPlayer({ audio, playing, toggleMusic }) {
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  useEffect(() => {
    const track = audio.current;
    const syncDuration = () => setDuration(Number.isFinite(track.duration) ? track.duration : 0);
    const syncPosition = () => setPosition(track.currentTime);
    syncDuration();
    syncPosition();
    track.addEventListener('durationchange', syncDuration);
    track.addEventListener('timeupdate', syncPosition);
    return () => {
      track.removeEventListener('durationchange', syncDuration);
      track.removeEventListener('timeupdate', syncPosition);
    };
  }, [audio]);
  const seek = event => {
    const time = event.currentTarget.valueAsNumber;
    audio.current.currentTime = time;
    setPosition(time);
  };
  return <div className="lv2-player">
    <svg className="lv2-player-icons" viewBox="0 0 208 24" aria-hidden="true">
      <path d="M0 2h5v8L21 0v9L38 0v24l-17-9v9L5 14v8H0Z" />
      <path transform="translate(208 0) scale(-1 1)" d="M0 2h5v8L21 0v9L38 0v24l-17-9v9L5 14v8H0Z" />
    </svg>
    <button type="button" onClick={toggleMusic} aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={playing}>
      {playing ? <Pause /> : <Play />}
    </button>
    <input type="range" aria-label={title} min={0} max={duration} step="any" disabled={!duration}
      value={position} onChange={seek} style={{ '--fraction': duration ? position / duration : 0 }} />
  </div>;
}

function Element({ element: e, onOpen, onGift, music }) {
  const p = e.props;
  let content;
  if (e.type === 'text') content = <div className="lv2-text" style={{ color: p.color, fontFamily: `"${p.fontFamily}"`, fontSize: p.fontSize, fontWeight: p.fontWeight, fontStyle: p.fontStyle, textAlign: p.textAlign, lineHeight: p.lineHeight ?? 1.2, letterSpacing: p.letterSpacing || 'normal', textDecoration: p.textDecoration, textTransform: p.textTransform }}>{p.typewriter?.enabled ? <TypedText text={p.content} options={p.typewriter} /> : p.content}</div>;
  if (e.type === 'image') content = p.tintColor ? <div role="img" aria-label={p.alt || undefined} style={{ width: '100%', height: '100%', backgroundColor: p.tintColor, maskImage: `url("${p.src}")`, maskPosition: 'center', maskRepeat: 'no-repeat', maskSize: p.fit, borderRadius: p.borderRadius }} /> : <img srcSet={p.srcSet} sizes={p.sizes} src={p.src} alt={p.alt} loading={e.y < 900 ? 'eager' : 'lazy'} decoding="async" style={{ width: '100%', height: '100%', objectFit: p.fit, background: p.bgColor, borderRadius: p.borderRadiusCorners ? `${p.borderRadiusCorners.tl}px ${p.borderRadiusCorners.tr}px ${p.borderRadiusCorners.br}px ${p.borderRadiusCorners.bl}px` : p.borderRadius, transform: p.flipH || p.flipV ? `scale(${p.flipH ? -1 : 1}, ${p.flipV ? -1 : 1})` : undefined }} />;
  if (e.type === 'shape') content = p.shapeType === 'divider' ? <div className="lv2-divider" style={{ borderTop: `${p.strokeWidth}px solid ${p.stroke}` }} /> : <div style={{ width: '100%', height: '100%', background: p.fill, border: `${p.strokeWidth}px solid ${p.stroke}`, boxShadow: p.shadow, borderRadius: p.shapeType === 'circle' ? '50%' : p.borderRadius }} />;
  if (e.type === 'calendar') content = <Calendar props={p} />;
  if (e.type === 'countdown') content = <Countdown props={p} />;
  if (e.type === 'gallery') content = <Gallery props={p} onOpen={onOpen} />;
  if (e.type === 'player') content = <MusicPlayer {...music} />;
  if (e.type === 'button') content = <a className="lv2-link" href={p.url} target="_blank" rel="noreferrer" style={{ background: p.bgColor, color: p.textColor, fontSize: p.fontSize, borderRadius: p.borderRadius }}>{p.icon === 'navigation' && <Navigation size={16} aria-hidden="true" />}{p.label}</a>;
  if (e.type === 'giftbox') content = <button className="lv2-gift" aria-label={p.modalTitle} onClick={onGift}><img src={p.imageSrc} alt="Hộp mừng cưới" /></button>;
  if (!e.visible || !content) return null;
  const animation = e.animation?.enabled !== false && e.animation?.type;
  const initial = { opacity: 0, x: animation === 'slideLeft' ? -50 : animation === 'slideRight' ? 50 : 0, y: animation === 'slideUp' ? 45 : animation === 'slideDown' ? -45 : 0, filter: animation === 'blurIn' ? 'blur(10px)' : undefined };
  return <div className="lv2-element" data-element-id={e.id} style={{ left: e.x, top: e.y, width: e.w, height: e.h, zIndex: e.zIndex, opacity: e.opacity, transform: e.rotation ? `rotate(${e.rotation}deg)` : undefined }}>
    <motion.div className={`lv2-content lv2-motion-${e.motion?.type || 'none'}`} style={{ '--lv2-speed': `${6 / (e.motion?.speed || 1)}s` }} initial={animation ? initial : false} whileInView={{ opacity: 1, x: 0, y: 0, filter: animation === 'blurIn' ? 'none' : undefined }} viewport={{ once: true, margin: '40px' }} transition={{ duration: e.animation?.duration || 1, delay: e.animation?.delay || 0 }}>{content}</motion.div>
  </div>;
}

export default function LoveWeddingV2() {
  const interaction = useV2Interactions();
  const closeGift = useCallback(() => setGift(false), []);
  const host = useRef(null);
  const audio = useRef(null);
  const [scale, setScale] = useState(Math.min(window.innerWidth, 500) / 500);
  const [playing, setPlaying] = useState(false);
  const [gift, setGift] = useState(false);
  const [viewer, setViewer] = useState(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / 500));
    observer.observe(host.current);
    const play = event => {
      if (!event.target.closest('.lv2-music, .lv2-player')) audio.current?.play().catch(() => {});
    };
    window.addEventListener('pointerdown', play, { once: true });
    return () => { observer.disconnect(); window.removeEventListener('pointerdown', play); };
  }, []);
  const closeViewer = useCallback(() => setViewer(null), []);
  const toggleMusic = () => {
    if (audio.current.paused) audio.current.play().catch(() => {});
    else audio.current.pause();
  };
  const music = { audio, playing, toggleMusic };
  return <div className="lv2-page" data-playing={playing} style={{ '--invitation-accent': '#5e613c', '--invitation-paper': '#fffff8' }}>
    <LoveWeddingV2Desktop interaction={interaction} onGift={() => setGift(true)} />
    <audio ref={audio} src={MUSIC_CONFIG.src} loop preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <button className="lv2-music" onClick={toggleMusic} aria-label={playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={playing}>{playing ? <Volume2 /> : <VolumeX />}</button>
    <div className="lv2-dust" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 100}%`, animationDelay: `${-i * 0.7}s`, animationDuration: `${5 + i % 7}s` }} />)}</div>
    <main ref={host} className="lv2-host" style={{ height: section.height * scale }}><div className="lv2-canvas" style={{ height: section.height, transform: `scale(${scale})`, background: section.background.value }}>{section.elements.map(element => <Element key={element.id} element={element} music={music} onOpen={(images, index) => setViewer({ images, index })} onGift={() => setGift(true)} />)}</div></main>
    <LoveWeddingV2Controls interaction={interaction} giftOpen={gift} onCloseGift={closeGift} />
    {viewer && <LoveWeddingV2Viewer images={viewer.images} initialIndex={viewer.index} onClose={closeViewer} />}
  </div>;
}
