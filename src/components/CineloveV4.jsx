import React, { useEffect, useRef, useState } from 'react';
import { Modal } from '@heroui/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import CineloveWishFooter from './CineloveWishFooter';
import GiftSheet from './CineloveGiftSheet';
import RoyalRSVPModal from './RoyalRSVPModal';
import { CineloveWeddingCountdown, Opening, WEDDING_COUNTDOWN_HEIGHT, useMusic } from './CineloveV2';
import { COUPLE_CONFIG, EVENTS_CONFIG, INVITATION_SIDE, RSVP_CONFIG, WEDDING_CONFIG } from '../config';
import { MainPartyTimeline } from './MainWeddingDetails';
import rawLayout from './cineloveV3Layout.json';
import photos from './cineloveV3Photos.json';
import v4Photos from './cineloveV4Photos.json';
import './CineloveV3Fonts.css';
import './CineloveV2.css';
import './CineloveV4.css';

const CANVAS_WIDTH = 393;
const isBrideInvitation = INVITATION_SIDE === 'bride';
const COVER_PHOTO_ID = 'lloojEpatD';
const coverPhoto = rawLayout.find(node => node.id === COVER_PHOTO_ID);
const CEREMONY_START = coverPhoto.top + coverPhoto.height - 1;
const CEREMONY_HEIGHT = isBrideInvitation ? 640 : 665;
const CEREMONY_SPACING = 30;
const TEMPLATE_TIMELINE_START = 696.99;
const CEREMONY_SHIFT = CEREMONY_HEIGHT + CEREMONY_SPACING - (TEMPLATE_TIMELINE_START - CEREMONY_START);
const TEMPLATE_CALENDAR_START = 1848.56;
const TEMPLATE_CALENDAR_END = 2510;
const { cover: coverImage, calendar: CALENDAR_PHOTO, album: albumPhotos } = v4Photos;
// The envelope's letter is the cover photo, which then zooms up onto the cover itself.
const COVER_LETTER = { src: coverImage.src };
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
// The template's scattered album collage (photos + decor, template top 3766–4115) is parked; a 1:6:1 grid
// (landscape / 3×2 portraits / landscape) flows in its place between the two halves of the tail canvas.
const TEMPLATE_ALBUM_START = 3766; // just under the "Album Ảnh Cưới" title, so it sits close to the grid
const TEMPLATE_ALBUM_END = 4115;
const OLD_ALBUM_NODES = new Set([...Object.keys(albumPhotos), 'kvTanQ5Zv0', '0eQLEte83f', 'n4I6OvgBTj', '4VXb02Ate7', '8lED4XvFOu']);
const SHOW_OLD_ALBUM = false;
const CUTS = [[1130, 1235], [TEMPLATE_CALENDAR_END, showPhotoStrips ? 3030 : 3260], [3700, 3722]];
if (!SHOW_OLD_ALBUM) CUTS.push([TEMPLATE_ALBUM_START, TEMPLATE_ALBUM_END]);
if (!showGiftSection) CUTS.push([3470, 3700]);
// The shared wedding details replace the template's invitation headline and couple profiles.
const DETAILS_START = 1235;
const DETAILS_END = 1830;
// v3's "Wedding Ceremony" card (title + arched "Save The Date" photo) sits between the countdown and the timeline.
const V3_CEREMONY_START = 1848.56;
// The card's own date and lunar lines (template 1906–1962) are dropped; the arched photo moves up into their place.
const V3_DATE_GAP = 58;
// The calendar overlay and the venue lines are dropped too, so the card ends just under the arched photo.
const V3_CEREMONY_HEIGHT = 636 - V3_DATE_GAP;
const V3_CEREMONY_IDS = ['JRm-HhEo6i', 'cLOhnmeugd', 'ZsRHPqgtNP', 'Oy_R2zGDMv'];
// Bride side only: the 09:00 wedding rite (couple, both families) sits inside the card, under its
// "Wedding Ceremony" title; everything below the title moves down by RITE_HEIGHT.
const RITE_HEIGHT = isBrideInvitation ? 250 : 0;
const RITE_OFFSET = 1903 - V3_CEREMONY_START; // just under the title
// The party timeline ends well above the template's next section; pull everything below it up.
const TIMELINE_TRIM = 12;
// Extra space under the countdown so it sits evenly (30px) between the blocks above and below it.
const V3_CEREMONY_GAP = 19;
const DETAILS_SHIFT = WEDDING_COUNTDOWN_HEIGHT + V3_CEREMONY_GAP + V3_CEREMONY_HEIGHT + RITE_HEIGHT - (DETAILS_END - DETAILS_START) - TIMELINE_TRIM;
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
const REVEAL_TARGETS = '.cl2-node[data-effect], .cl4-reveal';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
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
const COUNTDOWN_TOP = canvasTop(TEMPLATE_TIMELINE_START);
const V3_CEREMONY_TOP = COUNTDOWN_TOP + WEDDING_COUNTDOWN_HEIGHT + V3_CEREMONY_GAP;
const RITE_TOP = V3_CEREMONY_TOP + RITE_OFFSET;
const TIMELINE_TOP = V3_CEREMONY_TOP + V3_CEREMONY_HEIGHT + RITE_HEIGHT + 12;
const RSVP_TOP = canvasTop(templateRsvp.top);
const layout = rawLayout.filter(({ id, top }) => !REMOVED.has(id)
  && (top < TEMPLATE_TIMELINE_START || top >= DETAILS_END)
  && (top < TEMPLATE_CALENDAR_START || top >= TEMPLATE_CALENDAR_END)
  && (SHOW_OLD_ALBUM || !OLD_ALBUM_NODES.has(id))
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
const ALBUM_TOP = SHOW_OLD_ALBUM ? CANVAS_HEIGHT : canvasTop(TEMPLATE_ALBUM_END);
const TAIL_SPLIT = ALBUM_TOP - RSVP_TOP;
const layoutAfterRsvp = layout.filter(({ top }) => top >= RSVP_TOP).map(node => ({ ...node, top: node.top - RSVP_TOP }));
const layoutBeforeAlbum = layoutAfterRsvp.filter(({ top }) => top < TAIL_SPLIT);
const layoutAfterAlbum = layoutAfterRsvp.filter(({ top }) => top >= TAIL_SPLIT).map(node => ({ ...node, top: node.top - TAIL_SPLIT }));
// Old collage order (kept for SHOW_OLD_ALBUM):
// const album = layout.filter(({ id }) => albumPhotos[id]).sort((a, b) => a.top - b.top || a.left - b.left);
// 1:6:1 grid: a landscape photo, 3×2 portraits (2:3), a landscape photo. Each tile takes its photo's own ratio,
// so nothing is cropped.
const album = [
  { id: 'wide-hth-5884', shape: 'wide' },
  { id: 'e3HmvyrrPx' }, { id: 'DPTfZNV244' }, { id: 'Ksttiy24z0' },
  { id: '8WTc_I9xvg' }, { id: 'ZP0aX_4NEL' }, { id: '6dBnNAkjBe' },
  { id: 'wide-md-03253', shape: 'wide' },
];
const albumIndexById = new Map(SHOW_OLD_ALBUM ? album.map(({ id }, index) => [id, index]) : []);
const { groom, bride } = COUPLE_CONFIG;
const [day, month, year] = WEDDING_CONFIG.dateCompact.split('.');
const { reception } = EVENTS_CONFIG;
const { receptionTime, lunarDate: receptionLunarDate } = reception;
const SAVE_THE_DATE_ARCH = `<svg viewBox="0 0 275 70" width="100%" height="100%" overflow="visible" aria-hidden="true">
  <!-- concentric with the photo's arch (centre 138,175 in this box), a little outside it -->
  <path id="cl4-std-arc" d="M -6 88 A 168 168 0 0 1 282 88" fill="none" />
  <text fill="#926b0f" font-family="'Cormorant Garamond', Georgia, serif" font-style="italic" font-weight="600" font-size="32" letter-spacing="2">
    <textPath href="#cl4-std-arc" startOffset="50%" text-anchor="middle">Save the Date</textPath>
  </text>
</svg>`;
const v3CeremonyNodes = V3_CEREMONY_IDS.map(id => rawLayout.find(node => node.id === id)).map(node => ({
  ...node,
  top: V3_CEREMONY_TOP + node.top - V3_CEREMONY_START + (node.top - V3_CEREMONY_START > RITE_OFFSET ? RITE_HEIGHT - V3_DATE_GAP : 0),
  ...(node.id === 'JRm-HhEo6i' && { height: V3_CEREMONY_HEIGHT + RITE_HEIGHT }),
  // Centre the title in the space between the card's top edge and the content below it.
  ...(node.id === 'cLOhnmeugd' && { top: V3_CEREMONY_TOP + node.top - V3_CEREMONY_START + 18 }),
  // The template's arched "Welcome to our wedding" PNG is redrawn as live text.
  ...(node.id === 'ZsRHPqgtNP' && { kind: 'svg', svg: SAVE_THE_DATE_ARCH }),
}));
const WEDDING_RITE_TIME = '09:00';
// The hosting side is listed first.
const families = isBrideInvitation
  ? [{ label: 'Nhà gái', role: 'Cô dâu', person: bride }, { label: 'Nhà trai', role: 'Chú rể', person: groom }]
  : [{ label: 'Nhà trai', role: 'Chú rể', person: groom }, { label: 'Nhà gái', role: 'Cô dâu', person: bride }];
// Line-art icons replace the shared cartoon stickers on the v4 party timeline.
const TIMELINE_ART = {
  'Lễ đính hôn': '/assets/cl4/timeline/rings.svg',
  'Làm lễ': '/assets/cl4/timeline/rings.svg',
  'Check-in': '/assets/cl4/timeline/envelope.svg',
  'Đón khách': '/assets/cl4/timeline/envelope.svg',
  'Ăn tiệc': '/assets/cl4/timeline/toast.svg',
};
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
  return <section {...place(CEREMONY_START, 0, CANVAS_WIDTH, 19, 'none', 0, CEREMONY_HEIGHT)}
    className="cl2-node cl4-ceremony" aria-labelledby="cl4-ceremony-heading">
    <figure className="cl4-ceremony-quote cl4-reveal">
      <blockquote>Hành trình yêu thương của chúng tôi sắp bước sang một chương mới. Thật hạnh phúc khi có bạn hiện diện và chứng kiến khoảnh khắc ý nghĩa ấy.</blockquote>
      <span className="cl4-ceremony-divider" aria-hidden="true"><i />♥<i /></span>
    </figure>
    <div className="cl4-ceremony-invite cl4-reveal">
      <p>Trân trọng kính mời</p>
      <p className="cl4-ceremony-guest">Quý Khách</p>
      <p className="cl4-ceremony-note">Đến tham dự buổi tiệc thân mật chung vui cùng gia đình chúng tôi.</p>
    </div>
    <h2 id="cl4-ceremony-heading" className="cl4-reveal">
      <span className={`cl4-ceremony-title${isBrideInvitation ? ' cl4-ceremony-title--single-line' : ''}`}>
        {isBrideInvitation ? 'Được tổ chức vào lúc' : reception.title}
      </span>
      {!isBrideInvitation && 'Được tổ chức vào lúc'}
      <span>{receptionTime}, {dayOfWeek}</span>
    </h2>
    <time className="cl4-ceremony-date cl4-reveal" data-effect="stage" dateTime={`${year}-${month}-${day}T${receptionTime}:00+07:00`}>
      <span>Tháng {month}</span>
      <strong>{day}</strong>
      <span>Năm {year}</span>
    </time>
    {receptionLunarDate && <p className="cl4-ceremony-lunar cl4-reveal">({receptionLunarDate})</p>}
    <p className="cl4-ceremony-venue cl4-reveal">
      <strong>{isBrideInvitation ? 'Tại Tư Gia Nhà Gái' : reception.locationName}</strong>
      <span className="cl4-ceremony-address">{isBrideInvitation ? `${reception.locationName}, ${reception.address}` : reception.address}</span>
    </p>
    <a className="cl4-ceremony-pin cl4-reveal" href={reception.googleMapsDirectionsUrl} target="_blank" rel="noopener noreferrer">
      <img src="/assets/cl4/map-pin.png" width={16} height={16} alt="" />
      <span>Chỉ đường tới hạnh phúc</span>
    </a>
    <img className="cl4-ceremony-flowers cl4-reveal" src="/assets/cl3/ceremony-calla-lilies.webp" alt="" width={110} height={183} loading="lazy" decoding="async" />
  </section>;
}

function WeddingRite() {
  return <section {...place(RITE_TOP, 0, CANVAS_WIDTH, 40, 'none', 0, RITE_HEIGHT)}
    className="cl2-node cl4-ceremony cl4-ceremony-rite cl4-ceremony-rite--in-card" aria-labelledby="cl4-rite-heading">
      <h3 id="cl4-rite-heading" className="cl4-ceremony-rite-title cl4-reveal">Lễ Thành Hôn</h3>
      <div className="cl4-ceremony-couple cl4-reveal">
        {families.map(({ role, person }, index) => <React.Fragment key={role}>
          {index > 0 && <span className="cl4-ceremony-amp" aria-hidden="true">&amp;</span>}
          <p><span>{role}</span><strong>{person.shortName}</strong></p>
        </React.Fragment>)}
      </div>
      <div className="cl4-ceremony-families cl4-reveal">
        {families.map(({ label, person: { parents } }) => <div key={label}>
          <p className="cl4-ceremony-family-label">{label}</p>
          <p>{parents.father}</p>
          <p>{parents.mother}</p>
        </div>)}
      </div>
      <p className="cl4-ceremony-rite-time cl4-reveal">Được tổ chức vào lúc <time dateTime={`${year}-${month}-${day}T${WEDDING_RITE_TIME}:00+07:00`}>{WEDDING_RITE_TIME}</time></p>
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

function AlbumGrid({ onPreview }) {
  return <section className="cl4-album" aria-label="Album ảnh cưới">
    {album.map(({ id, shape }, index) => {
      const { grid, width = 480, height = 720 } = albumPhotos[id];
      return <button key={id} type="button" className={`cl4-album-tile cl4-reveal${shape === 'wide' ? ' is-wide' : ''}`}
        style={{ aspectRatio: `${width} / ${height}` }}
        aria-haspopup="dialog" aria-label={`Xem ảnh cưới ${index + 1}`} onClick={() => onPreview(index)}>
        <img src={grid} alt="" width={width} height={height} loading="lazy" decoding="async" />
      </button>;
    })}
  </section>;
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
  const [stage, setStage] = useState('closed');
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);
  const music = useMusic();
  const canReveal = !reducedMotion && typeof IntersectionObserver !== 'undefined';
  useEffect(() => {
    const preference = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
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
    if (stage !== 'ready' || !canReveal) return;
    const root = column.current;
    const reveal = node => {
      node.classList.add('cl2-in');
      observer.unobserve(node);
    };
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) reveal(entry.target);
    }), { threshold: 0.05, rootMargin: '0px 0px -6% 0px' });
    const revealFocused = event => {
      const node = event.target.closest(REVEAL_TARGETS);
      if (node) reveal(node);
    };
    root.querySelectorAll(REVEAL_TARGETS).forEach(node => {
      if (!node.classList.contains('cl2-in')) observer.observe(node);
    });
    root.addEventListener('focusin', revealFocused);
    return () => {
      observer.disconnect();
      root.removeEventListener('focusin', revealFocused);
    };
  }, [stage, canReveal]);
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
    {stage !== 'ready' && <Opening reducedMotion={reducedMotion} onOpen={music.start} onDone={() => setStage('ready')}
      letter={COVER_LETTER} zoomTo={() => column.current?.querySelector('.cl4-cover-image .cl2-photo')} />}
    <div className={`cl2-column${canReveal ? ' cl2-motion' : ''}`} ref={column} inert={stage !== 'ready'}>
      <div className="cl4-canvas-section" style={{ height: Math.floor(RSVP_TOP * scale) }}>
        <div className="cl2-canvas" style={{ height: RSVP_TOP, transform: canvasTransform }}>
          {layoutBeforeRsvp.map(renderCanvasNode)}
          <CeremonyDate />
          {/* <CineloveWeddingDetails top={COUNTDOWN_TOP} showAddress={false} /> */}
          <CineloveWeddingCountdown top={COUNTDOWN_TOP} />
          {v3CeremonyNodes.map(renderCanvasNode)}
          {isBrideInvitation && <WeddingRite />}
          <div {...place(TIMELINE_TOP, 20, CANVAS_WIDTH - 40, 20)} className="cl2-node cl4-timeline">
            <MainPartyTimeline showDescriptions={false} artByTitle={TIMELINE_ART} />
          </div>
          <WeddingCalendar />
        </div>
      </div>
      <RsvpSection onGift={openGift} />
      <div className="cl4-canvas-section" style={{ height: Math.floor(TAIL_SPLIT * scale) }}>
        <div className="cl2-canvas" style={{ height: TAIL_SPLIT, transform: canvasTransform }}>
          {layoutBeforeAlbum.map(renderCanvasNode)}
        </div>
      </div>
      {!SHOW_OLD_ALBUM && <AlbumGrid onPreview={setActiveAlbumIndex} />}
      <div className="cl4-canvas-section" style={{ height: Math.floor((CANVAS_HEIGHT - ALBUM_TOP) * scale) }}>
        <div className="cl2-canvas" style={{ height: CANVAS_HEIGHT - ALBUM_TOP, transform: canvasTransform }}>
          {layoutAfterAlbum.map(renderCanvasNode)}
        </div>
      </div>
    </div>
    {stage === 'ready' && <div className="cl2-ui">
      <button type="button" className={`cl2-audio${music.playing ? ' is-playing' : ''}`} onClick={music.toggle} aria-label={music.playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={music.playing}>
        <span className="cl2-audio-disc"><img src="/assets/cl2/audio-1.png" alt="" /></span>
        {!music.playing && <span className="cl2-audio-cancel" aria-hidden="true" />}
      </button>
      <button type="button" className="cl4-shoot" onClick={shootHearts}>💕 Bắn tim</button>
      <CineloveWishFooter onOpenGift={openGift} />
      {hearts.map(heart => <span key={heart.id} className="cl4-heart" aria-hidden="true" style={{ left: `${heart.left}%`, fontSize: heart.size, animationDelay: `${heart.delay}s` }} onAnimationEnd={() => setHearts(current => current.filter(item => item.id !== heart.id))}>♥</span>)}
    </div>}
    <GiftSheet isOpen={giftOpen} onClose={() => setGiftOpen(false)} />
    {activeAlbumIndex !== null && <AlbumPreview index={activeAlbumIndex} onClose={() => setActiveAlbumIndex(null)} onStep={stepAlbum} />}
  </main>;
}
