import React, { useCallback, useEffect, useRef, useState } from 'react';
import RoyalRSVPModal from './RoyalRSVPModal';
import { COUPLE_CONFIG, EVENTS_CONFIG, MUSIC_CONFIG, RSVP_CONFIG, TIMELINE_CONFIG, WEDDING_CONFIG } from '../config';
import layout from './cineloveLayout.json';
import photos from './cinelovePhotos.json';
import './CineloveFonts.css';
import './CineloveV2.css';

// The party timeline sits between the L.O.V.E photo and "We got married"; everything from there down moves below it.
const TIMELINE_ROW = 135;
const TIMELINE_SHIFT = 90 + TIMELINE_CONFIG.length * TIMELINE_ROW;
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
const layoutTop = top => top
  + (top >= 1700 ? TIMELINE_SHIFT : 0)
  + (top >= 2830 ? ADDRESS_SHIFT : 0)
  + (top >= ALBUM_TOP ? RSVP_SHIFT : 0)
  + (top >= RSVP_GAP_FROM ? RSVP_GAP : 0);
const DETAILS_CANVAS_TOP = layoutTop(DETAILS_TOP);
const RSVP_CANVAS_TOP = layoutTop(RSVP_GAP_FROM) - RSVP_GAP;
const DETAILS_LAYOUT = layout.filter(({ top }) => top >= DETAILS_TOP && top < RSVP_GAP_FROM)
  .map(node => ({ ...node, top: layoutTop(node.top) - DETAILS_CANVAS_TOP }));
const WEDDING_DETAILS_HEIGHT = RSVP_CANVAS_TOP - DETAILS_CANVAS_TOP;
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

const ADDRESS_LAYOUT_TOP = layoutTop(ADDRESS_TOP) - DETAILS_CANVAS_TOP;
const COUNTDOWN_NODES = DETAILS_LAYOUT.filter(node => node.top >= ADDRESS_LAYOUT_TOP);
const COUNTDOWN_LAYOUT_TOP = Math.min(...COUNTDOWN_NODES.map(node => node.top));
export const WEDDING_COUNTDOWN_HEIGHT = WEDDING_DETAILS_HEIGHT - COUNTDOWN_LAYOUT_TOP;

export function CineloveWeddingCountdown({ top }) {
  return <section className="cl2-wedding-details" style={{ top, height: WEDDING_COUNTDOWN_HEIGHT }} aria-label="Đếm ngược">
    {COUNTDOWN_NODES.map(node => <CanvasNode key={node.id} node={{ ...node, top: node.top - COUNTDOWN_LAYOUT_TOP }} />)}
  </section>;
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
