import React, { useCallback, useEffect, useRef, useState } from 'react';
import CineloveWishFooter from './CineloveWishFooter';
import GiftSheet from './CineloveGiftSheet';
import RoyalRSVPModal from './RoyalRSVPModal';
import { COUPLE_CONFIG, EVENTS_CONFIG, MUSIC_CONFIG, RSVP_CONFIG, TIMELINE_CONFIG, WEDDING_CONFIG } from '../config';
import layout from './cineloveLayout.json';
import photos from './cinelovePhotos.json';
import './CineloveFonts.css';
import './CineloveV2.css';

const CANVAS_WIDTH = 393;
// The party timeline sits between the L.O.V.E photo and "We got married"; everything from there down moves below it.
const TIMELINE_TOP = 1722;
const TIMELINE_ROW = 135;
const TIMELINE_SHIFT = 90 + TIMELINE_CONFIG.length * TIMELINE_ROW;
const CEREMONY_TOP = 1719.17;
const CEREMONY_END = 1987.1;
const DETAILS_TOP = 2510.36;
// The template has no venue text, so the layout below the map illustration is pushed down to make room for it.
const ADDRESS_TOP = 2818;
const ADDRESS_SHIFT = 92;
// The RSVP card grew taller than the template's, so the album section is pushed down as well.
const ALBUM_TOP = 3190;
const RSVP_SHIFT = 64;
// Gap between the countdown and the RSVP card, matching the space above the countdown.
const RSVP_GAP_FROM = 2900;
const RSVP_GAP = 30;
const CANVAS_HEIGHT = 4302 + ADDRESS_SHIFT + RSVP_SHIFT + RSVP_GAP + TIMELINE_SHIFT;
const layoutTop = top => top
  + (top >= 1700 ? TIMELINE_SHIFT : 0)
  + (top >= 2830 ? ADDRESS_SHIFT : 0)
  + (top >= ALBUM_TOP ? RSVP_SHIFT : 0)
  + (top >= RSVP_GAP_FROM ? RSVP_GAP : 0);
const DETAILS_CANVAS_TOP = layoutTop(DETAILS_TOP);
const RSVP_CANVAS_TOP = layoutTop(RSVP_GAP_FROM) - RSVP_GAP;
const isCeremonyNode = ({ top }) => top >= CEREMONY_TOP && top < CEREMONY_END;
const isDetailsNode = ({ top }) => top >= DETAILS_TOP && top < ALBUM_TOP;
const LAYOUT = layout.filter(node => !isCeremonyNode(node) && !isDetailsNode(node))
  .map(node => ({ ...node, top: layoutTop(node.top) }));
const CEREMONY_LAYOUT = layout.filter(isCeremonyNode).map(node => ({ ...node, top: node.top - CEREMONY_TOP }));
const DETAILS_LAYOUT = layout.filter(({ top }) => top >= DETAILS_TOP && top < RSVP_GAP_FROM)
  .map(node => ({ ...node, top: layoutTop(node.top) - DETAILS_CANVAS_TOP }));
const RSVP_LAYOUT = layout.filter(({ top }) => top >= RSVP_GAP_FROM && top < ALBUM_TOP)
  .map(node => ({ ...node, top: layoutTop(node.top) - RSVP_CANVAS_TOP }));
const WEDDING_CEREMONY_HEIGHT = CEREMONY_END - CEREMONY_TOP;
export const WEDDING_DETAILS_HEIGHT = RSVP_CANVAS_TOP - DETAILS_CANVAS_TOP;
const WEDDING_RSVP_HEIGHT = layoutTop(ALBUM_TOP) - RSVP_CANVAS_TOP;
const NBSP = ' ';
const DIRECTION_NODES = new Set(['UyfejciK6J', 'LuYUjaINTD', 'vty6CgcLAi', '4Jcr-VWSLo']);
const { groom, bride } = COUPLE_CONFIG;
const [day, month, year] = WEDDING_CONFIG.dateCompact.split('.');
const escapeHtml = value => value.replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
const parents = side => `${escapeHtml(side.parents.father)}<div>${escapeHtml(side.parents.mother)}</div>`;
const textOverrides = {
  ez4lA4uwGD: () => escapeHtml(`${groom.shortName}${NBSP}${NBSP}${NBSP}-${NBSP}${NBSP}${NBSP}${bride.shortName}`),
  h33FSwMUQp: () => `${WEDDING_CONFIG.dayOfWeek} - ${EVENTS_CONFIG.reception.receptionTime}`,
  'CNq-pJfjbN': () => WEDDING_CONFIG.dateCompact,
  nW4j2QCp38: () => parents(groom),
  nMgZqW5r_p: () => parents(bride),
  '80jGxlJjDB': () => escapeHtml(groom.shortName),
  sV0a1_yGJO: () => escapeHtml(bride.shortName),
  g28ylIyUKT: () => day,
  VtKg_8wxV1: () => `Tháng ${month}`,
  RbYhUBTK4k: () => `Năm ${year}`,
  G_YIvwC1Pa: () => WEDDING_CONFIG.dayOfWeek,
  'dtqQ_d8lZ1': () => EVENTS_CONFIG.reception.receptionTime,
  'SnoQpUQTP-': () => WEDDING_CONFIG.lunarDate && `(${escapeHtml(WEDDING_CONFIG.lunarDate)})`,
};

// Template typefaces are swapped for Cormorant Garamond (display) and Lora (body); size scales offset the font metrics.
const SERIF = "'Cormorant Garamond', 'Times New Roman', serif";
const BODY = "Lora, Georgia, serif";
const FONT_MAP = {
  'Katty Diona': { family: SERIF, weight: 700, scale: 0.8 },
  'Anisa Signature': { family: SERIF, weight: 600, style: 'italic', scale: 0.74 },
  'The Hamstter': { family: SERIF, weight: 600, style: 'italic', scale: 0.74 },
  Carlytte: { family: SERIF, weight: 500, style: 'italic', scale: 0.95 },
  PlayfairDisplay: { family: SERIF, weight: 600, scale: 1 },
  'Soul Note Display': { family: SERIF, weight: 600, scale: 1 },
  Montserrat: { family: BODY, weight: 400, scale: 0.98 },
  Quicksand: { family: BODY, weight: 500, scale: 0.98 },
  Arial: { family: SERIF, weight: 700, scale: 1 },
};
function themeText(style) {
  const font = FONT_MAP[String(style.fontFamily).replace(/["']/g, '')];
  if (!font) return style;
  return { ...style, fontFamily: font.family, fontWeight: font.weight, fontStyle: font.style || 'normal', fontVariantNumeric: 'lining-nums', whiteSpace: font.family === SERIF ? 'nowrap' : 'normal', overflow: 'visible', fontSize: `${(parseFloat(style.fontSize) * font.scale).toFixed(2)}px` };
}

function Countdown() {
  const [remaining, setRemaining] = useState([0, 0, 0, 0]);
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, WEDDING_CONFIG.targetDate.getTime() - Date.now());
      setRemaining([Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60]);
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);
  return <div className="cl2-countdown">{remaining.map((value, index) => <div key={index}><div>{value}</div><div>{['ngày', 'giờ', 'phút', 'giây'][index]}</div></div>)}</div>;
}

function RsvpCard() {
  const [open, setOpen] = useState(false);
  return <div className="cl2-rsvp">
    <h3>Xác nhận tham dự</h3>
    <p>{RSVP_CONFIG.note}</p>
    <p>{RSVP_CONFIG.welcomeNote}</p>
    <button type="button" onClick={() => setOpen(true)}>Xác nhận tham dự</button>
    <RoyalRSVPModal isOpen={open} onClose={() => setOpen(false)} />
  </div>;
}

function CanvasNode({ node, onGift }) {
  const { id, kind, motion } = node;
  let content = null;
  if (kind === 'text') {
    const html = id in textOverrides ? textOverrides[id]() : node.html;
    if (!html) return null;
    content = <div className="cl2-text" style={themeText(node.style)} dangerouslySetInnerHTML={{ __html: html }} />;
  } else if (kind === 'photo') {
    const portrait = id === '0GtG_Ca-Pj' ? groom : id === '-y9Dccetwj' ? bride : null;
    content = <img className="cl2-photo" {...photos[id]} alt={portrait ? `${portrait.fullName}` : `Ảnh cưới của ${groom.shortName} và ${bride.shortName}`} decoding="async" loading={node.top > 1500 ? 'lazy' : 'eager'} />;
  } else if (kind === 'decor') {
    const art = <div className="cl2-decor" style={{ backgroundImage: `url(${node.src})` }} />;
    content = node.action === 'gift'
      ? <button type="button" className="cl2-decor cl2-gift" style={{ backgroundImage: `url(${node.src})` }} aria-label="Gửi quà mừng cưới" onClick={onGift} />
      : art;
  } else if (kind === 'shape') {
    content = <div className="cl2-decor" dangerouslySetInnerHTML={{ __html: node.svg }} />;
  } else if (kind === 'countdown') {
    content = <Countdown />;
  } else if (kind === 'rsvp') {
    content = <RsvpCard />;
  }
  const isLink = DIRECTION_NODES.has(id);
  const Tag = isLink ? 'a' : 'div';
  const linkProps = isLink ? { href: EVENTS_CONFIG.reception.googleMapsUrl, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Chỉ đường đến địa điểm tổ chức' } : {};
  const boxStyle = {};
  if (node.shadow) boxStyle.boxShadow = node.shadow;
  if (node.animation) boxStyle.animation = `${node.animation[0]} ${node.animation[1]} ${node.animation[3]} ${node.animation[2]}`;
  if (isLink && kind === 'shape') Object.assign(boxStyle, { borderRadius: 8, overflow: 'hidden' });
  if (node.mask) { boxStyle.WebkitMaskImage = boxStyle.maskImage = `url(${node.mask})`; }
  return <Tag {...linkProps} className={`cl2-node${isLink ? ' is-link' : ''}`} data-design-id={id} data-effect={motion.effect !== 'none' ? motion.effect : undefined}
    style={{ top: node.top, left: node.left, width: node.width, height: node.height, zIndex: node.z, '--cl2-duration': `${motion.duration}s`, '--cl2-delay': `${motion.delay}s` }}>
    <div className={`cl2-box${node.mask ? ' cl2-masked' : ''}`} style={boxStyle}>{content}</div>
  </Tag>;
}

function AddressBlock({ top, label = 'Địa điểm tổ chức tiệc cưới' }) {
  const { locationName, address } = EVENTS_CONFIG.reception;
  return <div className="cl2-node" data-effect="fade-in" style={{ top, left: 24, width: 345, zIndex: 8, '--cl2-duration': '1.6s', '--cl2-delay': '0s' }}>
    <div className="cl2-address">
      <div className="cl2-address-label">{label}</div>
      <div className="cl2-address-name">{locationName}</div>
      <div className="cl2-address-line">{address}</div>
    </div>
  </div>;
}

function CineloveWeddingCeremony() {
  return <section className="cl2-wedding-details" style={{ top: layoutTop(CEREMONY_TOP), height: WEDDING_CEREMONY_HEIGHT }} aria-label="Lễ thành hôn">
    {CEREMONY_LAYOUT.map(node => <CanvasNode key={node.id} node={node} />)}
  </section>;
}

// Height the venue text adds to the details section; callers that hide it can subtract this.
export const WEDDING_DETAILS_ADDRESS_HEIGHT = ADDRESS_SHIFT;
const ADDRESS_LAYOUT_TOP = layoutTop(ADDRESS_TOP) - DETAILS_CANVAS_TOP;
const COUNTDOWN_NODES = DETAILS_LAYOUT.filter(node => node.top >= ADDRESS_LAYOUT_TOP);
const COUNTDOWN_LAYOUT_TOP = Math.min(...COUNTDOWN_NODES.map(node => node.top));
export const WEDDING_COUNTDOWN_HEIGHT = WEDDING_DETAILS_HEIGHT - COUNTDOWN_LAYOUT_TOP;

export function CineloveWeddingDetails({ top = DETAILS_CANVAS_TOP, addressLabel, showAddress = true }) {
  const height = WEDDING_DETAILS_HEIGHT - (showAddress ? 0 : ADDRESS_SHIFT);
  const nodes = showAddress ? DETAILS_LAYOUT : DETAILS_LAYOUT.map(node => node.top >= ADDRESS_LAYOUT_TOP
    ? { ...node, top: node.top - ADDRESS_SHIFT } : node);
  return <section className="cl2-wedding-details" style={{ top, height }} aria-label={showAddress ? 'Địa điểm tổ chức và đếm ngược' : 'Chỉ đường và đếm ngược'}>
    {nodes.map(node => <CanvasNode key={node.id} node={node} />)}
    {showAddress && <AddressBlock top={ADDRESS_LAYOUT_TOP} label={addressLabel} />}
  </section>;
}

export function CineloveWeddingCountdown({ top }) {
  return <section className="cl2-wedding-details" style={{ top, height: WEDDING_COUNTDOWN_HEIGHT }} aria-label="Đếm ngược">
    {COUNTDOWN_NODES.map(node => <CanvasNode key={node.id} node={{ ...node, top: node.top - COUNTDOWN_LAYOUT_TOP }} />)}
  </section>;
}

function CineloveWeddingRsvp({ onGift }) {
  return <section className="cl2-wedding-details" style={{ top: RSVP_CANVAS_TOP, height: WEDDING_RSVP_HEIGHT }} aria-label="Xác nhận tham dự">
    {RSVP_LAYOUT.map(node => <CanvasNode key={node.id} node={node} onGift={onGift} />)}
  </section>;
}

function Timeline() {
  const place = (top, left, width, z, effect = 'fade-in', delay = 0) => ({ 'data-effect': effect, style: { top, left, width, zIndex: z, '--cl2-duration': '1.5s', '--cl2-delay': `${delay}s` } });
  return <>
    <div className="cl2-node" {...place(TIMELINE_TOP, 8, 377, 20)}>
      <div className="cl2-timeline-heading">Timeline Tiệc</div>
      <div className="cl2-timeline-ornament" aria-hidden="true"><img src="/assets/cl2/story-heart.png" alt="" /></div>
    </div>
    <div className="cl2-node" {...place(TIMELINE_TOP + 74, 195.5, 1, 18)}><div className="cl2-timeline-line" style={{ height: TIMELINE_CONFIG.length * TIMELINE_ROW - 10 }} /></div>
    {TIMELINE_CONFIG.map((item, index) => {
      const top = TIMELINE_TOP + 82 + index * TIMELINE_ROW;
      const textLeft = index % 2 === 0;
      return <React.Fragment key={item.title}>
        <div className="cl2-node" {...place(top + 42, 190.5, 11, 21)}><div className="cl2-timeline-marker" aria-hidden="true">♥</div></div>
        <div className="cl2-node" {...place(top + 20, textLeft ? 8 : 210, 175, 19, textLeft ? 'slide-right' : 'slide-left', 0.2)}>
          <div className={`cl2-timeline-text${textLeft ? ' is-left' : ''}`}>
            <div className="cl2-timeline-time">{item.time}</div>
            <div className="cl2-timeline-title">{item.title}</div>
          </div>
        </div>
        <div className="cl2-node" {...place(top, textLeft ? 235 : 56, 100, 19, textLeft ? 'slide-left' : 'slide-right')}><img className="cl2-timeline-art" src={`/assets/cl2/story-${item.art}.png`} alt="" loading="lazy" /></div>
      </React.Fragment>;
    })}
  </>;
}

const ZOOM_MS = 1100;
// How long the letter takes to slide fully up out of the pocket before it zooms.
const LIFT_MS = 800;

// `zoomTo` (optional) returns the page element the letter photo should grow into once the envelope has opened;
// the photo flies from the letter onto it, then the white overlay fades to reveal the page underneath.
export function Opening({ onOpen, onDone, reducedMotion, letter = photos.letter, zoomTo }) {
  const [phase, setPhase] = useState('idle');
  const [flight, setFlight] = useState(null);
  const timers = useRef([]);
  const letterImage = useRef(null);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const later = (fn, ms) => timers.current.push(window.setTimeout(fn, ms));
  const zoom = async () => {
    const target = zoomTo?.();
    if (!letterImage.current || !target) return false;
    // Decode first so the flying copy never paints blank for a frame when it replaces the letter.
    const image = new Image();
    image.src = letter.src;
    await image.decode().catch(() => {});
    const rect = r => ({ top: r.top, left: r.left, width: r.width, height: r.height });
    // Freeze the envelope's float where it is (no jump), then measure, so the copy sits exactly on the letter.
    letterImage.current.closest('.cl2-envelope-component')?.classList.add('is-frozen');
    const from = letterImage.current.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!to.width) return false;
    setFlight({ style: rect(from), radius: 6 });
    // Two frames so the copy paints at the letter's spot before transitioning to the cover's.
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
    if (!zoomTo) { later(leave, 3000); return; }
    // Slide the letter clear of the pocket first, so the zoom starts from a photo that is already out.
    later(() => setPhase('lifting'), 2600);
    later(async () => { if (!(await zoom())) leave(); }, 2600 + LIFT_MS);
  };
  const opened = phase !== 'idle';
  return <div className={`cl2-opening${phase === 'leaving' ? ' is-leaving' : ''}${phase === 'zooming' || (flight && phase === 'leaving') ? ' is-zooming' : ''}`}>
    {/* Mounted (near-invisible) as soon as the envelope opens, so mobile browsers have decoded and painted
        the large photo long before it takes over from the letter; otherwise it can flash blank for a frame. */}
    {zoomTo && opened && <img className={`cl2-letter-flight${flight ? (flight.moving ? '' : ' is-placed') : ' is-standby'}`} src={letter.src} alt="" aria-hidden="true"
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

export default function CineloveV2() {
  const column = useRef(null);
  const [scale, setScale] = useState(1);
  const [stage, setStage] = useState('closed');
  const [giftOpen, setGiftOpen] = useState(false);
  const music = useMusic();
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / CANVAS_WIDTH));
    observer.observe(column.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = stage === 'ready' ? '' : 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
  }, [stage]);
  useEffect(() => {
    if (stage !== 'ready' || reducedMotion || !('IntersectionObserver' in window)) return;
    const root = column.current;
    root.classList.add('cl2-motion');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('cl2-in'); observer.unobserve(entry.target); }
    }), { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll('.cl2-node[data-effect]').forEach(node => observer.observe(node));
    return () => { observer.disconnect(); root.classList.remove('cl2-motion'); };
  }, [stage, reducedMotion]);
  return <main className="cl2-page" style={{ '--cl2-scale': scale }}>
    <h1 className="sr-only">Thiệp cưới {groom.shortName} và {bride.shortName}</h1>
    {stage !== 'ready' && <Opening reducedMotion={reducedMotion} onOpen={music.start} onDone={() => setStage('ready')} />}
    <div className="cl2-column" ref={column} style={{ height: CANVAS_HEIGHT * scale }}>
      <div className="cl2-canvas" style={{ height: CANVAS_HEIGHT, transform: `scale(${scale})` }}>
        {LAYOUT.map(node => <CanvasNode key={node.id} node={node} onGift={() => setGiftOpen(true)} />)}
        <Timeline />
        <CineloveWeddingCeremony />
        <CineloveWeddingDetails />
        <CineloveWeddingRsvp onGift={() => setGiftOpen(true)} />
      </div>
    </div>
    {stage === 'ready' && <div className="cl2-ui">
      <button type="button" className={`cl2-audio${music.playing ? ' is-playing' : ''}`} onClick={music.toggle} aria-label={music.playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={music.playing}>
        <span className="cl2-audio-disc"><img src="/assets/cl2/audio-1.png" alt="" /></span>
        {!music.playing && <span className="cl2-audio-cancel" aria-hidden="true" />}
      </button>
      <CineloveWishFooter onOpenGift={() => setGiftOpen(true)} />
    </div>}
    <GiftSheet isOpen={giftOpen} onClose={() => setGiftOpen(false)} />
  </main>;
}
