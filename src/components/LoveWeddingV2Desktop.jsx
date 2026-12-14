import React, { useEffect, useState } from 'react';
import { Gift, MessageCircle, QrCode, Send, Share2 } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import QRCode from 'qrcode';
import { RSVP_CONFIG, WEDDING_CONFIG } from '../config';
import { title } from './loveWeddingV2Data';

export default function LoveWeddingV2Desktop({ onGift, interaction }) {
  const [tab, setTab] = useState('wishes');
  const reduced = useReducedMotion();
  const indicator = <motion.span className="lv2-tab-indicator" layoutId={reduced ? undefined : 'lv2-tab-indicator'}
    transition={{ duration: .26, ease: [.22, 1, .36, 1] }} />;
  const { wishes, setWishOpen } = interaction;
  const [qr, setQr] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    QRCode.toDataURL(window.location.href, { width: 256, margin: 2, errorCorrectionLevel: 'M' }).then(value => { if (!controller.signal.aborted) setQr(value); }).catch(() => {});
    return () => controller.abort();
  }, []);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, url: window.location.href });
      else await navigator.clipboard.writeText(window.location.href);
    } catch {}
  };
  return <>
    <aside className="lv2-desktop-intro">
      <div className="lv2-desktop-brand"><img src="/apple-touch-icon.png" alt="" /> Thiệp cưới</div>
      <img className="lv2-desktop-cover" src="/og-image.jpg" alt={title} />
      <h2>{title}</h2>
      <p>{RSVP_CONFIG.welcomeNote}</p>
      <small>{WEDDING_CONFIG.dateCompact}</small>
    </aside>
    <aside className="lv2-desktop-panel">
      <div className="lv2-desktop-tabs" role="tablist">
        <button id="lv2-wishes-tab" role="tab" aria-selected={tab === 'wishes'} aria-controls="lv2-wishes-panel" onClick={() => setTab('wishes')}>Lời chúc{tab === 'wishes' && indicator}</button>
        <button id="lv2-phone-tab" role="tab" aria-selected={tab === 'phone'} aria-controls="lv2-phone-panel" onClick={() => setTab('phone')}>Xem trên điện thoại{tab === 'phone' && indicator}</button>
      </div>
      <div className="lv2-tab-panels">
        <div id="lv2-wishes-panel" className="lv2-wishes-panel" role="tabpanel" aria-labelledby="lv2-wishes-tab" inert={tab !== 'wishes'}>
          <div className="lv2-desktop-wishes">
            <p className="lv2-desktop-count">{wishes.length} lời chúc</p>
            {wishes.map((wish, index) => <article className="lv2-desktop-wish" key={wish.id || `${index}-${wish.name}`}>
              <span className="lv2-desktop-avatar" style={{ backgroundColor: ['#8b5cf6', '#f59e0b', '#f43f5e', '#6366f1', '#06b6d4'][index % 5] }}>{wish.name.trim().charAt(0).toUpperCase()}</span>
              <div><strong>{wish.name}</strong><p>{wish.message}</p></div>
            </article>)}
          </div>
          <div className="lv2-desktop-compose"><button onClick={() => setWishOpen(true)}>Gửi lời chúc...</button><button aria-label="Gửi lời chúc..." onClick={() => setWishOpen(true)}><Send size={19} /></button></div>
        </div>
        <div id="lv2-phone-panel" className="lv2-desktop-phone" role="tabpanel" aria-labelledby="lv2-phone-tab" inert={tab !== 'phone'}>
          {qr && <img src={qr} alt="Quét mã QR để mở thiệp trên điện thoại" />}
          <p>Quét mã QR để mở thiệp trên điện thoại</p>
        </div>
      </div>
    </aside>
    <div className="lv2-desktop-tools">
      <button aria-label="Lời chúc" onClick={() => setTab('wishes')}><MessageCircle />{wishes.length > 0 && <span>{wishes.length}</span>}</button>
      <button aria-label="Hộp Quà Yêu Thương" onClick={onGift}><Gift /></button>
      <button aria-label="Chia sẻ" onClick={share}><Share2 /></button>
      <button aria-label="Mã QR" onClick={() => setTab('phone')}><QrCode /></button>
    </div>

  </>;
}
