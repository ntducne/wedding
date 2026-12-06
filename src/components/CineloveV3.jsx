import React, { useEffect, useRef, useState } from 'react';
import CineloveWishFooter from './CineloveWishFooter';
import GiftSheet from './CineloveGiftSheet';
import RoyalRSVPModal from './RoyalRSVPModal';
import { useMusic } from './CineloveV2';
import { COUPLE_CONFIG, EVENTS_CONFIG, RSVP_CONFIG, TIMELINE_CONFIG, WEDDING_CONFIG } from '../config';
import rawLayout from './cineloveV3Layout.json';
import photos from './cineloveV3Photos.json';
import './CineloveV3Fonts.css';
import './CineloveV2.css';
import './CineloveV3.css';

const CANVAS_WIDTH = 393;
// The story section now shows the day's schedule (3 slots instead of 4) and the template's lower timeline is gone,
// so two vertical ranges are cut out and everything below moves up.
const CUTS = [[1130, 1235], [2610, 3030], [2990, 3030]];
const REMOVED = new Set(['iT95qJqlri', 'q6aa4ykLVJ', 'W7KExb4HeL', 'p6CH8Xfzi5', 'yuWhgjS_JU', 'PxOrniyLQn', 'eee9-uayT2',
  // Photobooth: only the two photo strips stay; the camera and its caption go.
  'qwJGqfhWQe', 'Jk-FVZJX_h']);
const STRIPS = new Set(['uz6sNPVP5q', 'Y-4jxqvfab', 'aeEVKfyjFI', '_DjwjTKdhB', 'N8EpN9cxIa', '7fc0CzUvVu', 's4Gk7BdF-x', 'f7dKx58tRT', 's62iPICr54']);
const shiftFor = top => CUTS.reduce((sum, [from, to]) => sum + (top >= to ? to - from : 0), 0);
const CANVAS_HEIGHT = 4273 - CUTS.reduce((sum, [from, to]) => sum + to - from, 0);
const layout = rawLayout.filter(node => !REMOVED.has(node.id)).map(node => {
  const next = { ...node, top: node.top - shiftFor(node.top) };
  if (STRIPS.has(node.id)) next.left = node.left - 50; // centre the strips now the camera is gone
  if (node.height) {
    CUTS.forEach(([from, to]) => { if (node.top < from && node.top + node.height > to) next.height -= to - from; });
  }
  // The vertical story line stops after the third slot.
  if (node.id === 'lMySjDHjGf') Object.assign(next, { top: 943, left: 13.5, width: 367 });
  return next;
});
const { groom, bride } = COUPLE_CONFIG;
const [day, month, year] = WEDDING_CONFIG.dateCompact.split('.');
const escapeHtml = value => value.replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
const { locationName, address, receptionTime } = EVENTS_CONFIG.reception;

const textOverrides = {
  'bpvu3s3-r_': 'Cô dâu',
  '93EhaxtEoT': escapeHtml(bride.shortName),
  HWmLmBLBvi: escapeHtml(groom.shortName),
  EQgwgU6iyE: `${receptionTime} - ${day}/${month}/${year} - ${WEDDING_CONFIG.dayOfWeek}`,
  boti76ydlL: WEDDING_CONFIG.lunarDate && `(${escapeHtml(WEDDING_CONFIG.lunarDate)})`,
  UbpXwCe5ex: escapeHtml(locationName),
  gXzOzY34Qw: escapeHtml(address),
  s62iPICr54: WEDDING_CONFIG.dateCompact,
};
const timelineText = {
  'Lễ đính hôn': 'Hai gia đình sum họp, trao nhau lời hẹn trước sự chứng kiến của người thân.',
  'Check-in': 'Đón khách, chụp ảnh lưu niệm và nhận những lời chúc đầu tiên.',
  'Ăn tiệc': 'Cùng nhau nâng ly, thưởng thức bữa tiệc và chung vui trong ngày trọng đại.',
  'Đón khách': 'Chào đón người thân, bạn bè và chụp ảnh lưu niệm cùng cô dâu chú rể.',
  'Làm lễ': 'Khoảnh khắc thiêng liêng khi hai chúng mình chính thức về chung một nhà.',
};
[['Pc9hSKfc_z', 'tXyoCgZ0HG', 'J8lr5DouoI'], ['tUCs-aYlPV', 'UUGTTcN-cW', 'WSYV_EoGa5'], ['Dx4tN_pUil', 'acR5JiY7uG', 'JW7si-dOmM']].forEach(([time, title, content], index) => {
  const item = TIMELINE_CONFIG[index];
  textOverrides[time] = item.time;
  textOverrides[title] = escapeHtml(item.title);
  textOverrides[content] = escapeHtml(timelineText[item.title] || '');
});
textOverrides['OSM7Y-J93G'] = 'Timeline Tiệc';
textOverrides['41Ae2Q0Izx'] = 'Hẹn gặp bạn';
textOverrides.GbGnxSYlIA = 'Rất mong được đón bạn tại tiệc cưới';
const textStyles = { gXzOzY34Qw: { fontSize: '13px', lineHeight: 1.6, fontFamily: 'Lora, Georgia, serif', color: '#000' }, UbpXwCe5ex: { textTransform: 'uppercase' } };

// Template typefaces are swapped for Cormorant Garamond (display) and Lora (body); size scales offset the font metrics.
const SERIF = "'Cormorant Garamond', 'Times New Roman', serif";
const BODY = "Lora, Georgia, serif";
const FONT_MAP = {
  Chillatos: { family: SERIF, weight: 600, style: 'italic', scale: 1.2 },
  EdwardianScriptRegular: { family: SERIF, weight: 600, style: 'italic', scale: 0.75 },
  'Qalogre Regular': { family: SERIF, weight: 600, scale: 0.95 },
  'BrikeyMoura Regular': { family: BODY, weight: 400, scale: 0.9 },
  'BrikeyMoura Italic': { family: SERIF, weight: 500, style: 'italic', scale: 1 },
  'scarlet-bradley.regular': { family: SERIF, weight: 600, scale: 1 },
};
function themeText(style) {
  const font = FONT_MAP[String(style.fontFamily).replace(/["']/g, '')];
  if (!font) return style;
  return { ...style, fontFamily: font.family, fontWeight: font.weight, fontStyle: font.style || 'normal', fontVariantNumeric: 'lining-nums', fontSize: `${(parseFloat(style.fontSize) * font.scale).toFixed(2)}px` };
}

const place = (top, left, width, z, effect = 'fade-in', delay = 0, height) => ({
  className: 'cl2-node',
  'data-effect': effect === 'none' ? undefined : effect,
  style: { top, left, width, height, zIndex: z, '--cl2-duration': '1.5s', '--cl2-delay': `${delay}s` },
});

function Calendar() {
  const first = (new Date(Number(year), Number(month) - 1, 1).getDay() + 6) % 7;
  const count = new Date(Number(year), Number(month), 0).getDate();
  return <div className="cl3-calendar" aria-label={`Lịch tháng ${month}/${year}, ngày cưới ${day}`}>
    {Array.from({ length: first }, (_, index) => <span key={`empty-${index}`} />)}
    {Array.from({ length: count }, (_, index) => <span key={index} className={index + 1 === Number(day) ? 'is-day' : undefined}><b>{index + 1}</b></span>)}
  </div>;
}

function Rsvp() {
  const [open, setOpen] = useState(false);
  return <div className="cl3-rsvp">
    <span>R.S.V.P.</span>
    <h3>Xác nhận tham dự</h3>
    <p>{RSVP_CONFIG.note}</p>
    <button type="button" onClick={() => setOpen(true)}>Gửi xác nhận</button>
    <RoyalRSVPModal isOpen={open} onClose={() => setOpen(false)} />
  </div>;
}

function CanvasNode({ node, onGift }) {
  const { id, kind, motion, css = {} } = node;
  let content = null;
  if (kind === 'text') {
    const html = id in textOverrides ? textOverrides[id] : node.html;
    if (!html) return null;
    content = <div className="cl2-text" style={{ ...themeText(node.style), ...textStyles[id] }} dangerouslySetInnerHTML={{ __html: html }} />;
  } else if (kind === 'photo') {
    content = <img className="cl2-photo" src={photos[id]} alt={`Ảnh cưới của ${groom.shortName} và ${bride.shortName}`} decoding="async" loading={node.top > 1200 ? 'lazy' : 'eager'} style={{ borderRadius: css.borderRadius }} />;
  } else if (kind === 'decor') {
    const props = { className: `cl2-decor${node.action ? ' cl2-gift' : ''}`, style: { backgroundImage: `url(${node.src})` } };
    content = node.action ? <button type="button" {...props} aria-label="Gửi quà mừng cưới" onClick={onGift} /> : <div {...props} />;
  } else if (kind === 'svg') {
    content = <div className={`cl2-decor${node.spin ? ' cl3-spin' : ''}`} dangerouslySetInnerHTML={{ __html: node.svg }} />;
  } else if (kind === 'calendar') {
    content = <Calendar />;
  } else if (kind === 'rsvp') {
    content = <Rsvp />;
  } else if (kind === 'phone') {
    // The template's "Liên hệ" buttons only appear when a phone number is configured.
    const person = id === 'HsrRuwfJ15' ? bride : groom;
    if (!person.phone) return null;
    content = <a className="cl3-phone" href={`tel:${person.phone}`}>Liên hệ</a>;
  }
  const boxStyle = { boxShadow: css.boxShadow, borderRadius: css.borderRadius, backgroundColor: css.backgroundColor, opacity: css.opacity };
  if (node.mask) { boxStyle.WebkitMaskImage = boxStyle.maskImage = `url(${node.mask})`; }
  const base = place(node.top, node.left, node.width, node.z, motion.effect, motion.delay, node.height);
  return <div {...base} style={{ ...base.style, '--cl2-duration': `${motion.duration}s` }} data-design-id={id}>
    {/* The rotation lives on an inner box so the reveal animation keeps the node's own transform. */}
    <div className={`cl2-box${node.mask ? ' cl2-masked' : ''}`} style={{ ...boxStyle, transform: node.transform }}>{content}</div>
  </div>;
}

// Parts the template groups together or that carry the couple's own schedule.
function Extras() {
  return <>
    <div {...place(30, 20, 353, 110, 'fade-in', .3)}>
      <div className="cl3-hero-text">
        <span>STAND BY ME AND</span>
        <strong>Hold me tight</strong>
        <p>My love for you is a promise that I made and intend to keep. I gave you my heart and hoped you hold it until the end of time.</p>
      </div>
    </div>
    <div {...place(534, 0, 183, 108, 'slide-right')}><div className="cl3-name">{bride.shortName}</div></div>
    <div {...place(516, 163, 66, 108)}><div className="cl3-amp">&amp;</div></div>
    <div {...place(534, 210, 183, 108, 'slide-left')}><div className="cl3-name">{groom.shortName}</div></div>
    <div {...place(605, 16, 362, 108, 'fade-in', .2)}><div className="cl3-date">{WEDDING_CONFIG.dateCompact}</div></div>
  </>;
}

export default function CineloveV3() {
  const column = useRef(null);
  const [scale, setScale] = useState(1);
  const [giftOpen, setGiftOpen] = useState(false);
  const [hearts, setHearts] = useState([]);
  const music = useMusic();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / CANVAS_WIDTH));
    observer.observe(column.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const root = column.current;
    root.classList.add('cl2-motion');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('cl2-in'); observer.unobserve(entry.target); }
    }), { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll('.cl2-node[data-effect]').forEach(node => observer.observe(node));
    return () => { observer.disconnect(); root.classList.remove('cl2-motion'); };
  }, []);
  const shootHearts = () => {
    const batch = Array.from({ length: 8 }, (_, index) => ({ id: `${Date.now()}-${index}`, left: 15 + Math.random() * 70, delay: index * .12, size: 18 + Math.random() * 20 }));
    setHearts(current => [...current.slice(-32), ...batch]);
  };
  return <main className="cl2-page cl3-page" style={{ '--cl2-scale': scale }}>
    <h1 className="sr-only">Thiệp cưới {groom.shortName} và {bride.shortName}</h1>
    <div className="cl2-column" ref={column} style={{ height: CANVAS_HEIGHT * scale }}>
      <div className="cl2-canvas" style={{ height: CANVAS_HEIGHT, transform: `scale(${scale})` }}>
        {layout.map(node => <CanvasNode key={node.id} node={node} onGift={() => setGiftOpen(true)} />)}
        <Extras />
      </div>
    </div>
    <div className="cl2-ui">
      <button type="button" className={`cl2-audio${music.playing ? ' is-playing' : ''}`} onClick={music.toggle} aria-label={music.playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={music.playing}>
        <span className="cl2-audio-disc"><img src="/assets/cl2/audio-1.png" alt="" /></span>
        {!music.playing && <span className="cl2-audio-cancel" aria-hidden="true" />}
      </button>
      <button type="button" className="cl3-shoot" onClick={shootHearts}>💕 Bắn tim</button>
      <CineloveWishFooter onOpenGift={() => setGiftOpen(true)} />
      {hearts.map(heart => <span key={heart.id} className="cl3-heart" aria-hidden="true" style={{ left: `${heart.left}%`, fontSize: heart.size, animationDelay: `${heart.delay}s` }} onAnimationEnd={() => setHearts(current => current.filter(item => item.id !== heart.id))}>♥</span>)}
    </div>
    {giftOpen && <GiftSheet onClose={() => setGiftOpen(false)} />}
  </main>;
}
