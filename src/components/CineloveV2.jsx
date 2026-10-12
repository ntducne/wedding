import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import RoyalRSVPModal from './RoyalRSVPModal';
import CineloveWishFooter from './CineloveWishFooter';
import { COUPLE_CONFIG, EVENTS_CONFIG, GIFT_CONFIG, WEDDING_CONFIG } from '../config';
import layout from './cineloveLayout.json';
import photos from './cinelovePhotos.json';
import './CineloveFonts.css';
import './CineloveV2.css';

const CANVAS_WIDTH = 500;
const RSVP_NODE = layout.find(node => node.kind === 'rsvp');
const RSVP_TOP = parseFloat(RSVP_NODE.style.top);
const RSVP_TEMPLATE_HEIGHT = parseFloat(RSVP_NODE.style.height);
const CANVAS_HEIGHT = 8382 + RSVP_TOP - 6871.12;
const GROOM_QR_TOP = parseFloat(layout.find(node => node.id === '6RGJcFAx2z').style.top) + 30.28;
const textOverrides = {
  gGIGEA6OsO: () => COUPLE_CONFIG.bride.shortName,
  qwGJp4zhBD: () => COUPLE_CONFIG.groom.shortName,
  nH7HtbJpq4: () => COUPLE_CONFIG.groom.fullName,
  JBgwRLwkbL: () => COUPLE_CONFIG.bride.fullName,
  fxn1f33Y3m: () => COUPLE_CONFIG.groom.parents.father,
  lEdDtKu3Tk: () => COUPLE_CONFIG.groom.parents.mother,
  PvD9attWk4: () => COUPLE_CONFIG.bride.parents.father,
  'UT8sz-i1-g': () => COUPLE_CONFIG.bride.parents.mother,
  '8B86R18A1v': () => '',
  tc9S5S9lDs: () => '',
  VPUtL1W7Ce: () => `Vào lúc ${EVENTS_CONFIG.reception.receptionTime} ${WEDDING_CONFIG.dayOfWeek}`,
  sMFaGlobqu: () => `Tháng ${WEDDING_CONFIG.targetDate.getMonth() + 1}`,
  '8lonBDS1Z_': () => WEDDING_CONFIG.day,
  vaCj1ozsWu: () => `Năm ${WEDDING_CONFIG.targetDate.getFullYear()}`,
  CZJb7cjbFz: () => WEDDING_CONFIG.lunarDate,
  e3zKsoJ7VU: () => EVENTS_CONFIG.reception.locationName,
  CKmU0S7mgD: () => `(${EVENTS_CONFIG.reception.address})`,
  Z5yYxBQgzB: () => COUPLE_CONFIG.bride.fullName,
  xWGqZQdC7S: () => COUPLE_CONFIG.bride.traits[2],
  Z_sqsL03TS: () => '',
  PKNdPfREuu: () => COUPLE_CONFIG.groom.fullName,
  kEUw8at2wW: () => COUPLE_CONFIG.groom.traits[2],
  E545CI_VBk: () => '',
  'dgk-5_grgZ': () => `${WEDDING_CONFIG.targetDate.getFullYear()} / Dec`,
  '4Q3-6-pwwI': () => EVENTS_CONFIG.reception.program[0]?.replace(' — ', ' : '),
  pr66tJKC64: () => EVENTS_CONFIG.reception.program[1]?.replace(' — ', ' : '),
  scGhyU0cqJ: () => EVENTS_CONFIG.reception.program[2]?.replace(' — ', ' : '),
  iPjImtIlr4: () => COUPLE_CONFIG.bride.shortName,
  vbVsmkFNC_: () => COUPLE_CONFIG.groom.shortName,
  t0Ya66JrSt: () => `${GIFT_CONFIG.bride.bankName} : ${GIFT_CONFIG.bride.accountNumber}`,
  D5MLJCGR1T: () => `${GIFT_CONFIG.groom.bankName} : ${GIFT_CONFIG.groom.accountNumber}`,
  yzG9SiFPMT: () => 'Gửi đến gia đình và bạn bè thân mến,\nCảm ơn bạn đã luôn đồng hành và dành tình cảm cho chúng mình. Thật hạnh phúc khi được cùng bạn chia sẻ ngày đặc biệt này.\nTrân trọng kính mời bạn đến dự lễ cưới của chúng mình.',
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
  return <div className="cine-countdown">{remaining.map((value, i) => <div key={i}><span>{value}</span><span>{['ngày', 'giờ', 'phút', 'giây'][i]}</span></div>)}</div>;
}

function Calendar() {
  const date = WEDDING_CONFIG.targetDate;
  const count = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const offset = (new Date(date.getFullYear(), date.getMonth(), 1).getDay() + 6) % 7;
  return <div className="cine-calendar" aria-label={`Lịch tháng ${date.getMonth() + 1}, ngày cưới ${WEDDING_CONFIG.day}`}>
    {Array.from({ length: offset }, (_, i) => <span key={`empty-${i}`} />)}
    {Array.from({ length: count }, (_, i) => <span key={i} className={i + 1 === Number(WEDDING_CONFIG.day) ? 'cine-calendar-selected' : ''}>{i + 1}</span>)}
  </div>;
}

function Envelope() {
  const [phase, setPhase] = useState('closed');
  const timer = useRef(null);
  const reducedMotion = useReducedMotion();
  const open = phase === 'open';
  const flapOpen = phase !== 'closed';
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const toggle = () => {
    if (phase === 'closed') {
      setPhase('opening');
      timer.current = window.setTimeout(() => setPhase('open'), reducedMotion ? 0 : 650);
    } else if (phase === 'open') {
      setPhase('closing');
      timer.current = window.setTimeout(() => setPhase('closed'), reducedMotion ? 0 : 750);
    }
  };
  return <motion.button className={`cine-envelope cine-envelope-${phase}`} animate={{ y: flapOpen ? 120 : 0 }} transition={{ duration: reducedMotion ? 0 : .65, ease: [.22, .7, .25, 1] }} onClick={toggle} disabled={phase === 'opening' || phase === 'closing'} aria-label={flapOpen ? 'Đóng thiệp mời' : 'Chạm để mở thiệp'} aria-expanded={flapOpen}>
    <motion.span className="cine-envelope-letter" initial={false} animate={{ y: open ? -418 : 0, scale: open ? 1 : .5, opacity: phase === 'closed' ? 0 : 1 }} transition={{ duration: reducedMotion ? 0 : .75, ease: [.22, .7, .25, 1] }}>
      <span className="cine-letter-kicker">TRÂN TRỌNG KÍNH MỜI</span>
      <span className="cine-letter-body">
        <img {...photos.envelope} alt="Thiệp mời của Hữu Tùng và Thu Hoài" />
        <span className="cine-letter-details">
          <span className="cine-letter-names"><span>{COUPLE_CONFIG.bride.shortName}</span><span className="cine-letter-ampersand">&</span><span>{COUPLE_CONFIG.groom.shortName}</span></span>
          <span className="cine-letter-date">{WEDDING_CONFIG.dateCompact}<br />{EVENTS_CONFIG.reception.receptionTime}</span>
        </span>
      </span>
      <span className="cine-letter-footer">Trân trọng đón tiếp quý khách</span>
    </motion.span>
    <motion.span className="cine-envelope-flap" animate={{ rotateX: flapOpen ? 180 : 0, zIndex: flapOpen ? 1 : 4 }} transition={{ duration: reducedMotion ? 0 : .65, ease: [.4, 0, .2, 1], zIndex: { duration: 0, delay: reducedMotion ? 0 : .325 } }} /><span className="cine-envelope-pocket" />
    <img className="cine-envelope-seal" src="/assets/cinelove/wax-seal.webp" alt="" />
    {open && <span className="cine-envelope-hearts" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <span key={i} style={{ '--heart-delay': `${i * .18}s`, '--heart-x': `${(i - 2) * 28}px` }}>♥</span>)}</span>}
  </motion.button>;
}

function RsvpForm({ onMeasure }) {
  const formRef = useRef(null);
  useEffect(() => {
    const element = formRef.current;
    const observer = new ResizeObserver(() => onMeasure(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, [onMeasure]);
  return <div ref={formRef} className="cine-original-rsvp"><RoyalRSVPModal inline /></div>;
}

function DesignNode({ node, formExtra }) {
  const { id, kind } = node;
  if (!EVENTS_CONFIG.reception.program[1] && ['6D0znjfSq8', 'cYR1ro10__', 'pr66tJKC64'].includes(id)) return null;
  if (!EVENTS_CONFIG.reception.program[2] && ['SJRSSa34BV', 'WM1IYthsws', 'scGhyU0cqJ'].includes(id)) return null;
  if (EVENTS_CONFIG.reception.program.length < 2 && id === 'aYUE311Jkd') return null;
  const style = { ...node.style };
  if (parseFloat(style.top) > RSVP_TOP) style.top = `${parseFloat(style.top) + formExtra}px`;
  const animation = { '--cine-duration': `${node.motion?.duration || 1.3}s`, '--cine-delay': `${node.motion?.delay || 0}s` };
  const effect = node.motion?.effect || 'slide-up';
  const nodeProps = { className: `cine-node cine-motion-${effect}`, style: { ...style, ...animation }, 'data-design-id': id };
  if (kind === 'text') {
    const content = id in textOverrides ? textOverrides[id]() : node.text;
    if (!content) return null;
    const textStyle = { ...node.textStyle };
    // Fit the couple's longer real names while retaining the template typography.
    if (['nH7HtbJpq4', 'JBgwRLwkbL'].includes(id)) textStyle.fontSize = '34px';
    if (['8B86R18A1v', 'tc9S5S9lDs'].includes(id)) textStyle.fontSize = '13px';
    if (['Z5yYxBQgzB', 'PKNdPfREuu'].includes(id)) textStyle.fontSize = '21px';
    if (id === 'Z_sqsL03TS') { style.left = '8px'; style.width = '192px'; textStyle.fontSize = '14px'; }
    if (id === 'E545CI_VBk') { style.left = '340px'; style.width = '155px'; textStyle.fontSize = '13px'; }
    if (id === 'kEUw8at2wW') { style.left = '342px'; style.width = '155px'; textStyle.fontSize = '21px'; }
    if (id === 'e3zKsoJ7VU') textStyle.fontSize = '24px';
    if (['t0Ya66JrSt', 'D5MLJCGR1T'].includes(id)) textStyle.fontSize = '11px';
    if (['4Q3-6-pwwI', 'pr66tJKC64', 'scGhyU0cqJ'].includes(id)) {
      style.left = '251px'; style.width = '234px'; textStyle.fontSize = '14px';
    }
    const monthFrame = ['sMFaGlobqu', 'vaCj1ozsWu'].includes(id);
    return <div {...nodeProps} className={`${nodeProps.className} cine-text`} style={{ ...style, ...animation }}><div className={`cine-reveal ${monthFrame ? 'cine-month-frame' : ''}`}><div style={textStyle}>{content}</div></div></div>;
  }
  if (kind === 'shape') return <div {...nodeProps} className={`${nodeProps.className} cine-shape`} style={{ ...style, ...animation, opacity: node.opacity }} aria-hidden="true"><div className="cine-reveal" style={node.shapeStyle} dangerouslySetInnerHTML={{ __html: node.svg }} /></div>;
  if (kind === 'photo') {
    const decorative = node.src.startsWith('/assets/cinelove/');
    const image = photos[id] || { src: id === 'TcR5JELvVK' ? GIFT_CONFIG.bride.qrUrl : node.src };
    return <div {...nodeProps}><img className={`cine-reveal cine-photo ${node.round ? 'cine-round' : ''}`} {...image} alt={decorative ? '' : id === 'TcR5JELvVK' ? 'Mã QR mừng cưới cô dâu' : 'Khoảnh khắc của Hữu Tùng và Thu Hoài'} decoding="async" loading={parseFloat(style.top) > 2600 ? 'lazy' : 'eager'} style={{ objectFit: decorative ? 'fill' : id === 'TcR5JELvVK' ? 'contain' : 'cover' }} /></div>;
  }
  const content = kind === 'envelope' ? <Envelope /> : kind === 'countdown' ? <Countdown /> : kind === 'calendar' ? <Calendar /> : null;
  return content ? <div {...nodeProps}><div className="cine-reveal cine-reveal-box">{content}</div></div> : null;
}

export default function CineloveV2() {
  const wrapper = useRef(null);
  const [scale, setScale] = useState(1);
  const [formHeight, setFormHeight] = useState(650);
  // Keep controls at their real screen size while reserving space in the scaled artwork.
  const formExtra = formHeight / scale - RSVP_TEMPLATE_HEIGHT;
  const onFormMeasure = useCallback(height => setFormHeight(Math.ceil(height)), []);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / CANVAS_WIDTH)));
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const root = wrapper.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || !('IntersectionObserver' in window)) return;
    root.classList.add('cine-motion-ready');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('cine-entered');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    root.querySelectorAll('.cine-node').forEach(node => observer.observe(node));
    const handlePreference = () => { if (preference.matches) root.classList.remove('cine-motion-ready'); };
    preference.addEventListener('change', handlePreference);
    return () => { observer.disconnect(); preference.removeEventListener('change', handlePreference); root.classList.remove('cine-motion-ready'); };
  }, []);
  return <main className="cinelove-page">
    <h1 className="sr-only">Thiệp cưới {COUPLE_CONFIG.groom.shortName} và {COUPLE_CONFIG.bride.shortName}</h1>
    <div className="cine-sheet-wrapper" ref={wrapper} style={{ height: (CANVAS_HEIGHT + formExtra) * scale }}>
      <div className="cine-sheet" style={{ transform: `scale(${scale})`, height: CANVAS_HEIGHT + formExtra }}>
        {layout.map(node => <DesignNode node={node} key={node.id} formExtra={formExtra} />)}
        <iframe className="cine-map" title="Bản đồ địa điểm tổ chức tiệc cưới" src={EVENTS_CONFIG.reception.googleMapsEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <div className="cine-node cine-motion-fade-in" style={{ top: GROOM_QR_TOP + formExtra, left: 34.5, width: 95.6, height: 95.6, zIndex: 79 }}><img className="cine-reveal cine-photo" src={GIFT_CONFIG.groom.qrUrl} alt="Mã QR mừng cưới chú rể" loading="lazy" /></div>
        <span className="cine-envelope-shadow" aria-hidden="true" />
      </div>
      <div className="cine-node cine-rsvp-node cine-motion-slide-up" style={{ top: RSVP_TOP * scale }}>
        <div className="cine-reveal"><RsvpForm onMeasure={onFormMeasure} /></div>
      </div>
    </div>
    <CineloveWishFooter />
  </main>;
}
