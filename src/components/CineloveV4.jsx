import React, { useEffect, useRef, useState } from 'react';
import { Modal } from '@heroui/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import CineloveWishFooter from './CineloveWishFooter';
import GiftSheet from './CineloveGiftSheet';
import RsvpForm from './RsvpForm';
import { Opening, useMusic } from './InvitationOpening';
import { COUPLE_CONFIG, EVENTS_CONFIG, INVITATION_SIDE, RSVP_CONFIG, WEDDING_CONFIG } from '../config';
import PartyTimeline from './PartyTimeline';
import { getInvitationConfig } from '../invitationConfig';
import v4Photos from './cineloveV4Photos.json';
import timelineEnvelope from '/assets/cl4/timeline/envelope.svg?raw';
import timelineRings from '/assets/cl4/timeline/rings.svg?raw';
import timelineToast from '/assets/cl4/timeline/toast.svg?raw';
import './CineloveFonts.css';
import './Cinelove.css';
import './CineloveV4.css';

const CANVAS_WIDTH = 393;
const isBrideInvitation = INVITATION_SIDE === 'bride';
const { cover: coverImage, calendar: CALENDAR_PHOTO, saveDate: SAVE_DATE_PHOTO, album } = v4Photos;
const COVER_HEIGHT = 568.63;
const CEREMONY_START = COVER_HEIGHT - 1;
const CEREMONY_HEIGHT = isBrideInvitation ? 640 : 665;
const COUNTDOWN_TOP = CEREMONY_START + CEREMONY_HEIGHT + 30;
const WEDDING_COUNTDOWN_HEIGHT = 65.54;
const CEREMONY_CARD_TOP = COUNTDOWN_TOP + WEDDING_COUNTDOWN_HEIGHT + 19;
const RITE_HEIGHT = 250;
const RITE_TOP = CEREMONY_CARD_TOP + 16;
const SAVE_DATE_TOP = RITE_TOP + RITE_HEIGHT;
const SAVE_DATE_HEIGHT = 467.13;
const CEREMONY_CARD_HEIGHT = 16 + RITE_HEIGHT + SAVE_DATE_HEIGHT + 24;
const TIMELINE_TOP = CEREMONY_CARD_TOP + CEREMONY_CARD_HEIGHT + 12;
const CALENDAR_TOP = TIMELINE_TOP + 427.57;
const CALENDAR_HEIGHT = Math.ceil(CANVAS_WIDTH * CALENDAR_PHOTO.height / CALENDAR_PHOTO.width);
const RSVP_TOP = CALENDAR_TOP + CALENDAR_HEIGHT + 22.6;
const ALBUM_TITLE_HEIGHT = 66.89;
const THANK_YOU_HEIGHT = 158;
const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const REVEAL_TARGETS = '.cl2-node[data-effect], .cl4-reveal';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const { groom, bride } = COUPLE_CONFIG;
const [day, month, year] = WEDDING_CONFIG.dateCompact.split('.');
const { reception, rite } = EVENTS_CONFIG;
const { receptionTime, lunarDate: receptionLunarDate } = reception;
const groomFamily = { label: 'Nhà trai', role: 'Chú rể', person: groom };
const brideFamily = { label: 'Nhà gái', role: 'Cô dâu', person: bride };
const families = isBrideInvitation ? [brideFamily, groomFamily] : [groomFamily, brideFamily];
const TIMELINE_ART = {
  'Lễ đính hôn': timelineRings,
  'Làm lễ': timelineRings,
  'Check-in': timelineEnvelope,
  'Đón khách': timelineEnvelope,
  'Ăn tiệc': timelineToast,
};
const SAVE_DATE_LINE = `${WEDDING_CONFIG.dateCompact.replaceAll('.', ' · ')}  |  ${getInvitationConfig(INVITATION_SIDE).venue.province}`;
const photoDescription = `Ảnh cưới của ${groom.shortName} và ${bride.shortName}`;

const place = (top, left, width, z, effect = 'fade-in', delay = 0, height, duration = 1.5) => ({
  className: 'cl2-node',
  'data-effect': effect === 'none' ? undefined : effect,
  style: { top, left, width, height, zIndex: z, '--cl2-duration': `${duration}s`, '--cl2-delay': `${delay}s` },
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
  return <section {...place(CALENDAR_TOP, 0, CANVAS_WIDTH, 20, 'fade-in', 0, CALENDAR_HEIGHT)}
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
      <span className="cl4-ceremony-title cl4-ceremony-title--single-line">Được tổ chức vào lúc</span>
      <span>{receptionTime}, {dayOfWeek}</span>
    </h2>
    <time className="cl4-ceremony-date cl4-reveal" data-effect="stage" dateTime={`${year}-${month}-${day}T${receptionTime}:00+07:00`}>
      <span>Tháng {month}</span>
      <strong>{day}</strong>
      <span>Năm {year}</span>
    </time>
    {receptionLunarDate && <p className="cl4-ceremony-lunar cl4-reveal">({receptionLunarDate})</p>}
    <p className="cl4-ceremony-venue cl4-reveal">
      <strong className={isBrideInvitation ? undefined : 'cl4-ceremony-hall'}>
        {isBrideInvitation ? 'Tại Tư Gia Nhà Gái' : reception.hallName}
      </strong>
      {!isBrideInvitation && <span className="cl4-ceremony-address">{reception.locationName}</span>}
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
      <h3 id="cl4-rite-heading" className="cl4-ceremony-rite-title cl4-reveal">{rite.title}</h3>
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
      <p className="cl4-ceremony-rite-time cl4-reveal">
        Được tổ chức vào lúc <time dateTime={`${year}-${month}-${day}T${rite.time}:00+07:00`}>{rite.time}, ngày {WEDDING_CONFIG.dateCompact}</time>
      </p>
  </section>;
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

function WeddingCountdown() {
  return <section className="cl2-wedding-details" style={{ top: COUNTDOWN_TOP, height: WEDDING_COUNTDOWN_HEIGHT }} aria-label="Đếm ngược">
    <div {...place(0, 132.99, 237.608, 7, 'fade-in', 0, 54.821, 1.6)}>
      <div className="cl2-box"><Countdown /></div>
    </div>
    <div {...place(0.01, 20.122, 91.097, 29, 'fade-in', 0, 54.767, 1.6)}>
      <div className="cl2-box"><div className="cl2-decor" style={{ backgroundImage: 'url(/assets/cl2/d15b13lb14ukl15r9vp6x.png)' }} /></div>
    </div>
  </section>;
}

function Cover() {
  return <div {...place(0, 0, CANVAS_WIDTH, 107, 'stage', 0, COVER_HEIGHT)}>
    <div className="cl2-box cl4-cover-image" style={{ transform: 'rotate(0deg) scale(1, 1)' }}>
      <img className="cl2-photo" src={coverImage.src} alt={photoDescription} decoding="async" loading="eager" />
      <div className="cl4-cover-copy" aria-hidden="true">
        <div className="cl4-cover-script">Wedding</div>
        <div className="cl4-cover-names"><span>{groom.shortName}</span><span>{bride.shortName}</span></div>
      </div>
    </div>
  </div>;
}

function SaveTheDate() {
  return <>
    <div {...place(CEREMONY_CARD_TOP, 10.49, 371.31, 1, 'fade-in', 0, CEREMONY_CARD_HEIGHT)}>
      <div className="cl2-box" style={{ backgroundColor: 'rgb(250, 247, 244)', transform: 'rotate(0deg)' }} />
    </div>
    <div {...place(SAVE_DATE_TOP, 45.2, 311.81, 48, 'stage', 0, SAVE_DATE_HEIGHT)} className="cl2-node cl4-save-the-date">
      <div className="cl4-std-backing" aria-hidden="true" />
      <div className="cl2-box cl4-std-card">
        <img className="cl2-photo" {...SAVE_DATE_PHOTO} alt={photoDescription} decoding="async" loading="lazy" />
        <div className="cl4-std-copy">
          <p className="cl4-std-script cl4-reveal">Save the date</p>
          <p className="cl4-std-names cl4-reveal">{bride.shortName} <span aria-hidden="true">+</span> {groom.shortName}</p>
          <p className="cl4-std-meta cl4-reveal">{SAVE_DATE_LINE}</p>
        </div>
      </div>
    </div>
  </>;
}

function AlbumTitle() {
  return <div {...place(23.31, 6.73, 377.28, 45, 'fade-in', 0.2)}>
    <div className="cl2-box" style={{ transform: 'rotate(0deg)' }}>
      <div className="cl2-text cl4-album-title">Album Ảnh Cưới</div>
    </div>
  </div>;
}

function ThankYou() {
  return <div {...place(12.43, 11.79, 363.84, 46, 'fade-in', 0.2)}>
    <div className="cl2-box" style={{ transform: 'rotate(0deg)' }}>
      <div className="cl2-text cl4-thank-you">
        Lời cảm ơn !
        <div>Chúng mình rất trân trọng sự có mặt của tất cả mọi người trong đám cưới của hai bên gia đình.&nbsp;</div>
        <div>Sự hiện diện, tình yêu và những lời chúc tốt đẹp của mọi người đã làm cho ngày đặc biệt của chúng mình thêm ý nghĩa và trọn vẹn!</div>
      </div>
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

  const { preview } = album[index];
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
    {album.map(({ grid, preview, width = 480, height = 720 }, index) => {
      return <button key={preview} type="button" className={`cl4-album-tile cl4-reveal${width > height ? ' is-wide' : ''}`}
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
    <RsvpForm />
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
  const canvasTransform = `scale(${scale})`;
  return <main className="cl2-page cl4-page" style={{ '--cl2-scale': scale }}>
    <h1 className="sr-only">Thiệp cưới {groom.shortName} và {bride.shortName}</h1>
    {stage !== 'ready' && <Opening reducedMotion={reducedMotion} onOpen={music.start} onDone={() => setStage('ready')}
      letter={coverImage} zoomTo={() => column.current?.querySelector('.cl4-cover-image .cl2-photo')} />}
    <div className={`cl2-column${canReveal ? ' cl2-motion' : ''}`} ref={column} inert={stage !== 'ready'}>
      <div className="cl4-canvas-section" style={{ height: Math.floor(RSVP_TOP * scale) }}>
        <div className="cl2-canvas" style={{ height: RSVP_TOP, transform: canvasTransform }}>
          <Cover />
          <CeremonyDate />
          <WeddingCountdown />
          <WeddingRite />
          <SaveTheDate />
          <div {...place(TIMELINE_TOP, 20, CANVAS_WIDTH - 40, 20)} className="cl2-node cl4-timeline">
            <PartyTimeline inlineArtByTitle={TIMELINE_ART} />
          </div>
          <WeddingCalendar />
        </div>
      </div>
      <RsvpSection onGift={openGift} />
      <div className="cl4-canvas-section" style={{ height: Math.floor(ALBUM_TITLE_HEIGHT * scale) }}>
        <div className="cl2-canvas" style={{ height: ALBUM_TITLE_HEIGHT, transform: canvasTransform }}>
          <AlbumTitle />
        </div>
      </div>
      <AlbumGrid onPreview={setActiveAlbumIndex} />
      <div className="cl4-canvas-section" style={{ height: Math.floor((THANK_YOU_HEIGHT) * scale) }}>
        <div className="cl2-canvas" style={{ height: THANK_YOU_HEIGHT, transform: canvasTransform }}>
          <ThankYou />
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
