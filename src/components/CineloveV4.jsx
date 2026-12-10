import React, { useEffect, useRef, useState } from 'react';
import { Modal } from '@heroui/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import CineloveWishFooter from './CineloveWishFooter';
import GiftSheet from './CineloveGiftSheet';
import RoyalRSVPModal from './RoyalRSVPModal';
import { CineloveWeddingDetails, WEDDING_DETAILS_ADDRESS_HEIGHT, WEDDING_DETAILS_HEIGHT as SHARED_DETAILS_HEIGHT, useMusic } from './CineloveV2';
import { COUPLE_CONFIG, EVENTS_CONFIG, RSVP_CONFIG, WEDDING_CONFIG } from '../config';
import { MainPartyTimeline } from './MainWeddingDetails';
import rawLayout from './cineloveV3Layout.json';
import photos from './cineloveV3Photos.json';
import v4Photos from './cineloveV4Photos.json';
import './CineloveV3Fonts.css';
import './CineloveV2.css';
import './CineloveV4.css';

// v4 shows the venue inside the ceremony block, so the shared details drop their address text.
const WEDDING_DETAILS_HEIGHT = SHARED_DETAILS_HEIGHT - WEDDING_DETAILS_ADDRESS_HEIGHT;

const CANVAS_WIDTH = 393;
const COVER_PHOTO_ID = 'lloojEpatD';
const coverPhoto = rawLayout.find(node => node.id === COVER_PHOTO_ID);
const CEREMONY_START = coverPhoto.top + coverPhoto.height - 1;
const CEREMONY_HEIGHT = 520;
const CEREMONY_SPACING = 50;
const TEMPLATE_TIMELINE_START = 696.99;
const CEREMONY_SHIFT = CEREMONY_HEIGHT + CEREMONY_SPACING - (TEMPLATE_TIMELINE_START - CEREMONY_START);
const TEMPLATE_CALENDAR_START = 1848.56;
const TEMPLATE_CALENDAR_END = 2510;
const { cover: coverImage, calendar: CALENDAR_PHOTO, album: albumPhotos } = v4Photos;
const CALENDAR_HEIGHT = Math.ceil(CANVAS_WIDTH * CALENDAR_PHOTO.height / CALENDAR_PHOTO.width);
const CALENDAR_SHIFT = CALENDAR_HEIGHT - (TEMPLATE_CALENDAR_END - TEMPLATE_CALENDAR_START);
const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const LEFT_PHOTO_STRIP = ['uz6sNPVP5q', 'Y-4jxqvfab', 'aeEVKfyjFI', 's4Gk7BdF-x', 'f7dKx58tRT'];
const RIGHT_PHOTO_STRIP = ['_DjwjTKdhB', 'N8EpN9cxIa', '7fc0CzUvVu', 's62iPICr54'];
const GIFT_SECTION = ['ymEHS4H52g', 'dCXNX8bNWU', 'AVMTe7IGG6'];
const PHOTO_STRIPS = new Set([...LEFT_PHOTO_STRIP, ...RIGHT_PHOTO_STRIP]);
const OPTIONAL_NODES = new Set([...PHOTO_STRIPS, ...GIFT_SECTION]);
const VISIBLE_OPTIONAL_NODES = new Set([
  // ...LEFT_PHOTO_STRIP,
  // ...RIGHT_PHOTO_STRIP,
  // ...GIFT_SECTION,
]);
const showPhotoStrips = [...PHOTO_STRIPS].some(id => VISIBLE_OPTIONAL_NODES.has(id));
const showGiftSection = GIFT_SECTION.some(id => VISIBLE_OPTIONAL_NODES.has(id));
const CUTS = [[1130, 1235], [TEMPLATE_CALENDAR_END, showPhotoStrips ? 3030 : 3260], [3700, 3722]];
if (!showGiftSection) CUTS.push([3470, 3700]);
// The shared wedding details replace the template's invitation headline and couple profiles.
const DETAILS_START = 1235;
const DETAILS_END = 1830;
const DETAILS_SHIFT = WEDDING_DETAILS_HEIGHT - (DETAILS_END - DETAILS_START);
const templateRsvp = rawLayout.find(node => node.kind === 'rsvp');
const RSVP_END = templateRsvp.top + templateRsvp.height;
const RSVP_FORM_CLASSES = {
  form: 'cl4-rsvp-fields',
  field: 'cl4-rsvp-field',
  select: 'cl4-rsvp-field',
  label: 'cl4-rsvp-label',
  control: 'cl4-rsvp-control',
  popover: 'cl4-rsvp-popover',
  row: 'cl4-rsvp-row',
  submit: 'cl4-rsvp-submit',
  error: 'cl4-rsvp-error',
  success: 'cl4-rsvp-success',
};
const REMOVED = new Set(['PxOrniyLQn', 'eee9-uayT2',
  templateRsvp.id,
  'UbpXwCe5ex', 'gXzOzY34Qw',
  'qwJGqfhWQe', 'Jk-FVZJX_h']);
const canvasTop = top => top - CUTS.reduce((sum, [from, to]) => sum + (top >= to ? to - from : 0), 0)
  + (top >= TEMPLATE_TIMELINE_START ? CEREMONY_SHIFT : 0)
  + (top >= DETAILS_END ? DETAILS_SHIFT : 0)
  + (top >= TEMPLATE_CALENDAR_END ? CALENDAR_SHIFT : 0)
  - (top >= RSVP_END ? templateRsvp.height : 0);
const CANVAS_HEIGHT = canvasTop(4273);
const ADDRESS_TOP = canvasTop(TEMPLATE_TIMELINE_START);
const TIMELINE_TOP = ADDRESS_TOP + WEDDING_DETAILS_HEIGHT + 12;
const RSVP_TOP = canvasTop(templateRsvp.top);
const TAIL_HEIGHT = CANVAS_HEIGHT - RSVP_TOP;
const layout = rawLayout.filter(({ id, top }) => !REMOVED.has(id)
  && (top < TEMPLATE_TIMELINE_START || top >= DETAILS_END)
  && (top < TEMPLATE_CALENDAR_START || top >= TEMPLATE_CALENDAR_END)
  && (!OPTIONAL_NODES.has(id) || VISIBLE_OPTIONAL_NODES.has(id))).map(node => {
  const next = { ...node, top: canvasTop(node.top) };
  if (node.id === COVER_PHOTO_ID) { delete next.mask; next.motion = { ...node.motion, effect: 'stage' }; } // the frame stays put; its photo animates inside (see CSS)
  if (PHOTO_STRIPS.has(node.id)) next.left = node.left - 50; // centre the strips now the camera is gone
  if (node.height) {
    CUTS.forEach(([from, to]) => { if (node.top < from && node.top + node.height > to) next.height -= to - from; });
  }
  return next;
});
const layoutBeforeRsvp = layout.filter(({ top }) => top < RSVP_TOP);
const layoutAfterRsvp = layout.filter(({ top }) => top >= RSVP_TOP).map(node => ({ ...node, top: node.top - RSVP_TOP }));
const album = layout.filter(({ id }) => albumPhotos[id]).sort((a, b) => a.top - b.top || a.left - b.left);
const albumIndexById = new Map(album.map(({ id }, index) => [id, index]));
const { groom, bride } = COUPLE_CONFIG;
const [day, month, year] = WEDDING_CONFIG.dateCompact.split('.');
const { receptionTime, lunarDate: receptionLunarDate } = EVENTS_CONFIG.reception;
const photoDescription = `Ảnh cưới của ${groom.shortName} và ${bride.shortName}`;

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
  const firstWeekday = (new Date(Number(year), Number(month) - 1, 1).getDay() + 6) % 7;
  const dayCount = new Date(Number(year), Number(month), 0).getDate();
  return <div className="cl4-calendar" aria-label={`Lịch tháng ${month}/${year}, ngày cưới ${day}`}>
    <span className="cl4-calendar-year" aria-hidden="true">{year}</span>
    <p className="cl4-calendar-month">Tháng {month}</p>
    <div className="cl4-calendar-grid">
      {WEEKDAYS.map(label => <span className="cl4-calendar-weekday" key={label}>{label}</span>)}
      {Array.from({ length: firstWeekday }, (_, index) => <span key={`empty-${index}`} aria-hidden="true" />)}
      {Array.from({ length: dayCount }, (_, index) => {
        const date = index + 1;
        const isWeddingDay = date === Number(day);
        return <time key={date} dateTime={`${year}-${month}-${String(date).padStart(2, '0')}`}
          className={isWeddingDay ? 'is-day' : undefined} aria-current={isWeddingDay ? 'date' : undefined}>
          {date}
        </time>;
      })}
    </div>
  </div>;
}

function WeddingCalendar() {
  return <section {...place(canvasTop(TEMPLATE_CALENDAR_START), 0, CANVAS_WIDTH, 20, 'fade-in', 0, CALENDAR_HEIGHT)}
    className="cl2-node cl4-wedding-calendar" aria-label="Lịch cưới">
    <img className="cl4-wedding-portrait" {...CALENDAR_PHOTO} alt={photoDescription} loading="lazy" decoding="async" />
    <div className="cl4-calendar-stamp" aria-hidden="true">
      <strong>{day}</strong>
      <span>{month}</span>
      <span>{year.slice(-2)}</span>
    </div>
    <Calendar />
  </section>;
}

function CeremonyDate() {
  const { dayOfWeek } = WEDDING_CONFIG;
  return <section {...place(CEREMONY_START, 0, CANVAS_WIDTH, 19, 'stage', 0, CEREMONY_HEIGHT)}
    className="cl2-node cl4-ceremony" aria-labelledby="cl4-ceremony-heading">
    <figure className="cl4-ceremony-quote">
      <blockquote>Hành trình yêu thương của chúng tôi sắp bước sang một chương mới. Thật hạnh phúc khi có bạn hiện diện và chứng kiến khoảnh khắc ý nghĩa ấy.</blockquote>
      <span className="cl4-ceremony-divider" aria-hidden="true"><i />♥<i /></span>
    </figure>
    <div className="cl4-ceremony-invite">
      <p>Trân trọng kính mời</p>
      <p className="cl4-ceremony-guest">Quý Khách</p>
      <p className="cl4-ceremony-note">Đến tham dự buổi tiệc thân mật chung vui cùng gia đình chúng tôi.</p>
    </div>
    <h2 id="cl4-ceremony-heading"><span className="cl4-ceremony-title">Lễ Đính Hôn</span>Được tổ chức vào lúc<span>{receptionTime}, {dayOfWeek}</span></h2>
    <time className="cl4-ceremony-date" dateTime={`${year}-${month}-${day}T${receptionTime}:00+07:00`}>
      <span>Tháng {month}</span>
      <strong>{day}</strong>
      <span>Năm {year}</span>
    </time>
    {receptionLunarDate && <p className="cl4-ceremony-lunar">({receptionLunarDate})</p>}
    <p className="cl4-ceremony-venue"><strong>Tại Tư Gia Nhà Gái</strong><span>Thôn Ích Hậu, Xã Đông Kinh,</span> <span>Tỉnh Hà Tĩnh</span></p>
    <img className="cl4-ceremony-flowers" src="/assets/cl3/ceremony-calla-lilies.webp" alt="" width={110} height={183} loading="lazy" decoding="async" />
  </section>;
}

function CanvasNode({ node, onGift, onPreview }) {
  const { id, kind, motion, css = {} } = node;
  const isCover = id === COVER_PHOTO_ID;
  const albumIndex = albumIndexById.get(id);
  let content = null;
  if (kind === 'text') {
    const html = id === 's62iPICr54' ? WEDDING_CONFIG.dateCompact : node.html;
    if (!html) return null;
    content = <div className="cl2-text" style={themeText(node.style)} dangerouslySetInnerHTML={{ __html: html }} />;
  } else if (albumIndex !== undefined) {
    content = <button type="button" className="cl4-album-photo" aria-haspopup="dialog"
      aria-label={`Xem ảnh cưới ${albumIndex + 1}`} onClick={() => onPreview(albumIndex)}>
      <img className="cl2-photo" src={albumPhotos[id].src} alt="" loading="lazy" decoding="async" style={{ borderRadius: css.borderRadius }} />
    </button>;
  } else if (kind === 'photo') {
    content = <img className="cl2-photo" src={isCover ? coverImage.src : photos[id]} alt={photoDescription} decoding="async" loading={isCover ? 'eager' : 'lazy'} style={{ borderRadius: css.borderRadius }} />;
  } else if (kind === 'decor') {
    const props = { className: `cl2-decor${node.action ? ' cl2-gift' : ''}`, style: { backgroundImage: `url(${node.src})` } };
    content = node.action ? <button type="button" {...props} aria-label="Gửi quà mừng cưới" onClick={onGift} /> : <div {...props} />;
  } else if (kind === 'svg') {
    content = <div className={`cl2-decor${node.spin ? ' cl4-spin' : ''}`} dangerouslySetInnerHTML={{ __html: node.svg }} />;
  }
  const boxStyle = { boxShadow: css.boxShadow, borderRadius: css.borderRadius, backgroundColor: css.backgroundColor, opacity: css.opacity };
  if (node.mask) { boxStyle.WebkitMaskImage = boxStyle.maskImage = `url(${node.mask})`; }
  const base = place(node.top, node.left, node.width, node.z, motion.effect, motion.delay, node.height);
  return <div {...base} style={{ ...base.style, '--cl2-duration': `${motion.duration}s` }} data-design-id={id}>
    {/* The rotation lives on an inner box so the reveal animation keeps the node's own transform. */}
    <div className={`cl2-box${node.mask ? ' cl2-masked' : ''}${isCover ? ' cl4-cover-image' : ''}`} style={{ ...boxStyle, transform: node.transform }}>
      {content}
      {isCover && <div className="cl4-cover-copy" aria-hidden="true">
        <div className="cl4-cover-script">Wedding</div>
        <div className="cl4-cover-names"><span>{groom.shortName}</span><span>{bride.shortName}</span></div>
      </div>}
    </div>
  </div>;
}

function AlbumPreview({ index, onClose, onStep }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      onStep(event.key === 'ArrowLeft' ? -1 : 1);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStep]);

  const { preview } = albumPhotos[album[index].id];
  return <Modal isOpen onOpenChange={open => { if (!open) onClose(); }}>
    <Modal.Backdrop className="cl4-preview-backdrop" isDismissable>
      <Modal.Container placement="center" className="!p-3">
        <Modal.Dialog aria-label="Album ảnh cưới" className="cl4-preview-dialog">
          <Modal.CloseTrigger className="cl4-preview-close" aria-label="Đóng xem ảnh"><X size={22} /></Modal.CloseTrigger>
          <img className="cl4-preview-image" src={preview} alt={`${photoDescription}, ảnh ${index + 1}`} decoding="async" />
          <div className="cl4-preview-controls">
            <button type="button" onClick={() => onStep(-1)} aria-label="Ảnh trước"><ChevronLeft size={22} /></button>
            <span aria-live="polite">Ảnh {index + 1} / {album.length}</span>
            <button type="button" onClick={() => onStep(1)} aria-label="Ảnh sau"><ChevronRight size={22} /></button>
          </div>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  </Modal>;
}

function RsvpSection({ onGift }) {
  return <section className="cl4-rsvp-card cl4-reveal" aria-labelledby="cl4-rsvp-heading">
    <header className="cl4-rsvp-header">
      <h2 id="cl4-rsvp-heading">Xác nhận tham dự</h2>
      <div className="cl4-rsvp-invitation">
        <img className="cl4-rsvp-portrait" src="/assets/cl2/324y1yasrmto6ti5s2a2oo.png" alt="" loading="lazy" />
        <div className="cl4-rsvp-message">
          <p>{RSVP_CONFIG.note}</p>
          <p>{RSVP_CONFIG.welcomeNote}</p>
          <button className="cl4-rsvp-gift" type="button" onClick={onGift}>
            <img src="/assets/cl2/bc7ro23uqhun7ge954163l.png" alt="" loading="lazy" />
            Gửi quà mừng
          </button>
        </div>
      </div>
    </header>
    <RoyalRSVPModal inline formClasses={RSVP_FORM_CLASSES} showNamePlaceholder={false} successImage="/assets/cl4/rsvp-couple.webp" guestTerm="bạn" />
  </section>;
}

export default function CineloveV4() {
  const column = useRef(null);
  const [scale, setScale] = useState(1);
  const [giftOpen, setGiftOpen] = useState(false);
  const [activeAlbumIndex, setActiveAlbumIndex] = useState(null);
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
    root.querySelectorAll('.cl2-node[data-effect], .cl4-reveal').forEach(node => observer.observe(node));
    return () => { observer.disconnect(); root.classList.remove('cl2-motion'); };
  }, []);
  const shootHearts = () => {
    const batch = Array.from({ length: 8 }, (_, index) => ({ id: `${Date.now()}-${index}`, left: 15 + Math.random() * 70, delay: index * .12, size: 18 + Math.random() * 20 }));
    setHearts(current => [...current.slice(-32), ...batch]);
  };
  const stepAlbum = step => setActiveAlbumIndex(index => index === null ? null : (index + step + album.length) % album.length);
  const openGift = () => setGiftOpen(true);
  const renderCanvasNode = node => <CanvasNode key={node.id} node={node} onGift={openGift} onPreview={setActiveAlbumIndex} />;
  const canvasTransform = `scale(${scale})`;
  return <main className="cl2-page cl4-page" style={{ '--cl2-scale': scale }}>
    <h1 className="sr-only">Thiệp cưới {groom.shortName} và {bride.shortName}</h1>
    <div className="cl2-column" ref={column}>
      <div className="cl4-canvas-section" style={{ height: RSVP_TOP * scale }}>
        <div className="cl2-canvas" style={{ height: RSVP_TOP, transform: canvasTransform }}>
          {layoutBeforeRsvp.map(renderCanvasNode)}
          <CeremonyDate />
          <CineloveWeddingDetails top={ADDRESS_TOP} showAddress={false} />
          <div {...place(TIMELINE_TOP, 20, CANVAS_WIDTH - 40, 20)} className="cl2-node cl4-timeline">
            <MainPartyTimeline showDescriptions={false} />
          </div>
          <WeddingCalendar />
        </div>
      </div>
      <RsvpSection onGift={openGift} />
      <div className="cl4-canvas-section" style={{ height: TAIL_HEIGHT * scale }}>
        <div className="cl2-canvas" style={{ height: TAIL_HEIGHT, transform: canvasTransform }}>
          {layoutAfterRsvp.map(renderCanvasNode)}
        </div>
      </div>
    </div>
    <div className="cl2-ui">
      <button type="button" className={`cl2-audio${music.playing ? ' is-playing' : ''}`} onClick={music.toggle} aria-label={music.playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={music.playing}>
        <span className="cl2-audio-disc"><img src="/assets/cl2/audio-1.png" alt="" /></span>
        {!music.playing && <span className="cl2-audio-cancel" aria-hidden="true" />}
      </button>
      <button type="button" className="cl4-shoot" onClick={shootHearts}>💕 Bắn tim</button>
      <CineloveWishFooter onOpenGift={openGift} />
      {hearts.map(heart => <span key={heart.id} className="cl4-heart" aria-hidden="true" style={{ left: `${heart.left}%`, fontSize: heart.size, animationDelay: `${heart.delay}s` }} onAnimationEnd={() => setHearts(current => current.filter(item => item.id !== heart.id))}>♥</span>)}
    </div>
    <GiftSheet isOpen={giftOpen} onClose={() => setGiftOpen(false)} />
    {activeAlbumIndex !== null && <AlbumPreview index={activeAlbumIndex} onClose={() => setActiveAlbumIndex(null)} onStep={stepAlbum} />}
  </main>;
}
