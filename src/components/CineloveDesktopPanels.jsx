import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Send, Volume2, VolumeX } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { COUPLE_CONFIG, RSVP_CONFIG, WEDDING_CONFIG } from '../config';
import './CineloveDesktopPanels.css';

const title = `${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName}`;

export default function CineloveDesktopPanels({ wishes, onCompose, music }) {
  const [tab, setTab] = useState('wishes');
  const reduced = useReducedMotion();
  const indicator = <motion.span className="cl4-tab-indicator" layoutId={reduced ? undefined : 'cl4-tab-indicator'}
    transition={{ duration: .26, ease: [.22, 1, .36, 1] }} />;
  const [qr, setQr] = useState('');
  const list = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(window.location.href, { width: 256, margin: 2, errorCorrectionLevel: 'M' }))
      .then(value => { if (!controller.signal.aborted) setQr(value); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useLayoutEffect(() => {
    const root = list.current;
    if (reduced || tab !== 'wishes' || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      let order = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.style.setProperty('--wish-delay', `${80 + order++ * 140}ms`);
        target.classList.remove('is-waiting');
        target.classList.add('is-revealed');
      }
    }, { root });
    for (const row of root.querySelectorAll('article:not(.is-revealed)')) {
      row.classList.add('is-waiting');
      observer.observe(row);
    }
    return () => observer.disconnect();
  }, [wishes, tab, reduced]);
  return <>
    <aside className="cl4-desktop-intro">
      <div className="cl4-desktop-brand"><img src="/apple-touch-icon.png" alt="" /> Thiệp cưới</div>
      <img className="cl4-desktop-cover" src="/og-image.jpg" alt={title} />
      <h2>{title}</h2>
      <p>{RSVP_CONFIG.welcomeNote}</p>
      <small>{WEDDING_CONFIG.dateCompact}</small>
    </aside>
    <button type="button" className="cl4-music" onClick={music.toggle} aria-label={music.playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={music.playing}>
      {music.playing ? <Volume2 /> : <VolumeX />}
    </button>
    <aside className="cl4-desktop-panel">
      <div className="cl4-desktop-tabs" role="tablist">
        <button id="cl4-wishes-tab" role="tab" aria-selected={tab === 'wishes'} aria-controls="cl4-wishes-panel" onClick={() => setTab('wishes')}>Lời chúc{tab === 'wishes' && indicator}</button>
        <button id="cl4-phone-tab" role="tab" aria-selected={tab === 'phone'} aria-controls="cl4-phone-panel" onClick={() => setTab('phone')}>Xem trên điện thoại{tab === 'phone' && indicator}</button>
      </div>
      <div className="cl4-tab-panels">
        <div id="cl4-wishes-panel" className="cl4-wishes-panel" role="tabpanel" aria-labelledby="cl4-wishes-tab" inert={tab !== 'wishes'}>
          <div className="cl4-desktop-wishes" ref={list}>
            <p className="cl4-desktop-count">{wishes.length} lời chúc</p>
            {wishes.map((wish, index) => <article className="cl4-desktop-wish" key={wish.id || `${index}-${wish.name}`}>
              <span className="cl4-desktop-avatar" style={{ backgroundColor: ['#8b5cf6', '#f59e0b', '#f43f5e', '#6366f1', '#06b6d4'][index % 5] }}>{wish.name.trim().charAt(0).toUpperCase()}</span>
              <div><strong>{wish.name}</strong><p>{wish.message}</p></div>
            </article>)}
          </div>
          <div className="cl4-desktop-compose"><button onClick={onCompose}>Gửi lời chúc...</button><button aria-label="Gửi lời chúc..." onClick={onCompose}><Send size={19} /></button></div>
        </div>
        <div id="cl4-phone-panel" className="cl4-desktop-phone" role="tabpanel" aria-labelledby="cl4-phone-tab" inert={tab !== 'phone'}>
          {qr && <img src={qr} alt="Quét mã QR để mở thiệp trên điện thoại" />}
          <p>Quét mã QR để mở thiệp trên điện thoại</p>
        </div>
      </div>
    </aside>
  </>;
}
