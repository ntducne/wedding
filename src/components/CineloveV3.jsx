import React, { useEffect, useRef, useState } from 'react';
import CineloveWishFooter from './CineloveWishFooter';
import GiftSheet from './CineloveGiftSheet';
import RoyalRSVPModal from './RoyalRSVPModal';
import { useMusic } from './CineloveV2';
import { COUPLE_CONFIG, EVENTS_CONFIG, RSVP_CONFIG, STORY_CONFIG, TIMELINE_CONFIG, WEDDING_CONFIG } from '../config';
import layout from './cineloveV3Layout.json';
import photos from './cineloveV3Photos.json';
import './CineloveV3Fonts.css';
import './CineloveV2.css';
import './CineloveV3.css';

const CANVAS_WIDTH = 393;
const CANVAS_HEIGHT = 4273;
const { groom, bride } = COUPLE_CONFIG;
const [day, month, year] = WEDDING_CONFIG.dateCompact.split('.');
const escapeHtml = value => value.replace(/[&<>]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
const { locationName, address, receptionTime, googleMapsEmbedUrl } = EVENTS_CONFIG.reception;
// The template's story columns are narrow, so long chapter titles and texts get shorter versions.
const SHORT_TITLES = { 'Ánh Nhìn Đầu Tiên': 'Gặp Gỡ', 'Những Ngày Cận Kề Tết Nguyên Đán': 'Ngỏ Lời', 'Ngày Chung Đôi': 'Chung Đôi' };
const SHORT_TEXTS = { 'Những Ngày Cận Kề Tết Nguyên Đán': 'Rủ nhau đi ăn mừng sinh nhật trước khi về quê ăn Tết, anh ngỏ lời và hai đứa yêu nhau lúc nào không hay.' };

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
const storyIds = [
  ['Pc9hSKfc_z', 'tXyoCgZ0HG', 'J8lr5DouoI'],
  ['tUCs-aYlPV', 'UUGTTcN-cW', 'WSYV_EoGa5'],
  ['Dx4tN_pUil', 'acR5JiY7uG', 'JW7si-dOmM'],
  ['q6aa4ykLVJ', 'p6CH8Xfzi5', 'yuWhgjS_JU'],
];
storyIds.forEach(([date, title, content], index) => {
  const item = STORY_CONFIG[index];
  textOverrides[date] = item.date;
  textOverrides[title] = escapeHtml(SHORT_TITLES[item.title] || item.title);
  textOverrides[content] = escapeHtml(SHORT_TEXTS[item.title] || item.content);
});
const textStyles = { gXzOzY34Qw: { fontSize: '13px', lineHeight: 1.6, fontFamily: "'BrikeyMoura Regular', serif", color: '#000' }, UbpXwCe5ex: { textTransform: 'uppercase' } };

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
    content = <div className="cl2-text" style={{ ...node.style, ...textStyles[id] }} dangerouslySetInnerHTML={{ __html: html }} />;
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
  const centers = TIMELINE_CONFIG.map((_, index) => 70 + index * (252 / Math.max(1, TIMELINE_CONFIG.length - 1)));
  const icons = ['carriage', 'arch', 'champagne'];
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
    <div {...place(2630, 46, 300, 60, 'fade-in', 0, 172)}>
      <iframe className="cl3-map" style={{ width: 300, height: 172 }} src={googleMapsEmbedUrl} title={`Bản đồ ${locationName}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
    {TIMELINE_CONFIG.map((item, index) => <div key={item.title} {...place(2901, centers[index] - 55, 110, 40, 'slide-right', index * .2)}>
      <div className="cl3-timeline">
        <div className="cl3-timeline-time">{item.time}</div>
        <div className="cl3-timeline-icon"><img src={`/assets/cl3/tl-${icons[index % icons.length]}.png`} alt="" loading="lazy" /></div>
        <div className="cl3-timeline-label">{item.title}</div>
      </div>
    </div>)}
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
