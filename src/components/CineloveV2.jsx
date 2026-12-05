import React, { useCallback, useEffect, useRef, useState } from 'react';
import CineloveWishFooter from './CineloveWishFooter';
import GiftSheet from './CineloveGiftSheet';
import { COUPLE_CONFIG, EVENTS_CONFIG, MUSIC_CONFIG, RSVP_CONFIG, WEDDING_CONFIG } from '../config';
import layout from './cineloveLayout.json';
import photos from './cinelovePhotos.json';
import './CineloveFonts.css';
import './CineloveV2.css';

const CANVAS_WIDTH = 393;
const CANVAS_HEIGHT = 6244;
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
  const [name, setName] = useState('');
  const [attending, setAttending] = useState('yes');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const submit = async event => {
    event.preventDefault();
    if (!name.trim()) { setError('Vui lòng nhập họ và tên.'); return; }
    setStatus('sending');
    setError('');
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), phone: '', attending, side: 'both', guests: '1', message: '' }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || `Máy chủ phản hồi mã lỗi HTTP ${response.status}. Vui lòng thử lại!`);
      }
      setStatus('done');
    } catch (failure) {
      setError(failure.message || 'Không thể kết nối đến máy chủ. Vui lòng thử lại!');
      setStatus('idle');
    }
  };
  if (status === 'done') {
    return <div className="cl2-rsvp cl2-rsvp-done" role="status">
      <h3>Cảm ơn bạn!</h3>
      <div>{attending === 'yes' ? 'Chúng mình rất mong được đón bạn trong ngày vui.' : 'Rất tiếc bạn không thể đến. Cảm ơn bạn đã báo cho chúng mình.'}</div>
      <button type="button" onClick={() => { setStatus('idle'); setName(''); setAttending('yes'); }}>Gửi lại</button>
    </div>;
  }
  return <div className="cl2-rsvp">
    <h3>Xác nhận tham dự</h3>
    <form onSubmit={submit} noValidate>
      <div>
        <label htmlFor="cl2-rsvp-name">Họ và tên</label>
        <input id="cl2-rsvp-name" type="text" name="rsvp-name" placeholder="Nhập tên của bạn" value={name} onChange={event => setName(event.target.value)} autoComplete="name" />
      </div>
      <fieldset>
        <legend>Bạn sẽ tham dự chứ?</legend>
        <label><input type="radio" name="rsvp-attendance" value="yes" checked={attending === 'yes'} onChange={() => setAttending('yes')} /><span>Có, tôi sẽ tham dự</span></label>
        <label><input type="radio" name="rsvp-attendance" value="no" checked={attending === 'no'} onChange={() => setAttending('no')} /><span>Tôi bận, rất tiếc không thể tham dự</span></label>
      </fieldset>
      {error && <p className="cl2-rsvp-error" role="alert">{error}</p>}
      <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Đang gửi...' : 'Gửi xác nhận'}</button>
    </form>
  </div>;
}

function CanvasNode({ node, onGift }) {
  const { id, kind, motion } = node;
  let content = null;
  if (kind === 'text') {
    const html = id in textOverrides ? textOverrides[id]() : node.html;
    if (!html) return null;
    content = <div className="cl2-text" style={node.style} dangerouslySetInnerHTML={{ __html: html }} />;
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
  if (node.mask) { boxStyle.WebkitMaskImage = boxStyle.maskImage = `url(${node.mask})`; }
  return <Tag {...linkProps} className={`cl2-node${isLink ? ' is-link' : ''}`} data-design-id={id} data-effect={motion.effect !== 'none' ? motion.effect : undefined}
    style={{ top: node.top, left: node.left, width: node.width, height: node.height, zIndex: node.z, '--cl2-duration': `${motion.duration}s`, '--cl2-delay': `${motion.delay}s` }}>
    <div className={`cl2-box${node.mask ? ' cl2-masked' : ''}`} style={boxStyle}>{content}</div>
  </Tag>;
}

function Opening({ onOpen, onDone, reducedMotion }) {
  const [phase, setPhase] = useState('idle');
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const open = () => {
    if (phase !== 'idle') return;
    setPhase('opening');
    onOpen();
    timers.current.push(window.setTimeout(() => setPhase('leaving'), reducedMotion ? 300 : 3000));
    timers.current.push(window.setTimeout(onDone, reducedMotion ? 600 : 3500));
  };
  const opened = phase !== 'idle';
  return <div className={`cl2-opening${phase === 'leaving' ? ' is-leaving' : ''}`}>
    <div className="cl2-opening-inner">
      <div className={`cl2-opening-title${opened ? ' is-hidden' : ''}`}>- Chạm vào thiệp để mở -</div>
      <button type="button" className="cl2-envelope-component" onClick={open} aria-label="Chạm vào thiệp để mở">
        <div className="cl2-envelope-shadow" />
        <div className={`cl2-envelope ${opened ? 'cl2-open' : 'cl2-close'}`}>
          <div className="cl2-front cl2-flap" />
          <div className="cl2-front cl2-pocket" />
          <div className="cl2-wax-seal" />
          <div className="cl2-letter"><img {...photos.letter} sizes="212px" alt="" /></div>
          <div className="cl2-hearts"><div className="cl2-heart a1" /><div className="cl2-heart a2" /><div className="cl2-heart a3" /></div>
        </div>
      </button>
    </div>
  </div>;
}

function useMusic() {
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
        {layout.map(node => <CanvasNode key={node.id} node={node} onGift={() => setGiftOpen(true)} />)}
      </div>
    </div>
    {stage === 'ready' && <div className="cl2-ui">
      <button type="button" className={`cl2-audio${music.playing ? ' is-playing' : ''}`} onClick={music.toggle} aria-label={music.playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={music.playing}>
        <span className="cl2-audio-disc"><img src="/assets/cl2/audio-1.png" alt="" /></span>
        {!music.playing && <span className="cl2-audio-cancel" aria-hidden="true" />}
      </button>
      <CineloveWishFooter onOpenGift={() => setGiftOpen(true)} />
    </div>}
    {giftOpen && <GiftSheet onClose={() => setGiftOpen(false)} />}
  </main>;
}
