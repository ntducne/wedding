import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, MessageCircle, Send, X } from 'lucide-react';
import { GIFT_CONFIG, RSVP_CONFIG } from '../config';
import { section } from './loveWeddingV2Data';
import './LoveWeddingV2Controls.css';

const giftProps = section.elements.find(e => e.type === 'giftbox').props;

export function useV2Interactions() {
  const [wishes, setWishes] = useState([]);
  const [wishOpen, setWishOpen] = useState(false);
  const refresh = useCallback(async signal => {
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, { signal });
      const result = await response.json();
      if (response.ok && result.ok === true && Array.isArray(result.wishes)) setWishes(result.wishes.filter(wish => wish.name && wish.message));
    } catch {}
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    const interval = setInterval(() => refresh(controller.signal), 60000);
    return () => { controller.abort(); clearInterval(interval); };
  }, [refresh]);
  return { wishes, wishOpen, setWishOpen, refresh };
}

export function V2Sheet({ open, onClose, label, children, className = '' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector('button')?.focus({ preventScroll: true });
    const key = event => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const controls = [...ref.current.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex="0"]')];
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', key); previousFocus?.focus({ preventScroll: true }); };
  }, [open, onClose]);
  return createPortal(<AnimatePresence>{open && <div className={`lv2-ui lv2-sheet-overlay ${className}`}>
    <motion.div className="lv2-sheet-shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
    <motion.div ref={ref} className="lv2-sheet-dialog" role="dialog" aria-modal="true" aria-label={label} initial={{ y: reduced ? 0 : '100%' }} animate={{ y: 0 }} exit={{ y: reduced ? 0 : '100%' }} transition={{ duration: reduced ? 0 : .28, ease: [.22, 1, .36, 1] }}>{children}</motion.div>
  </div>}</AnimatePresence>, document.body);
}

function GiftAccount({ label, account, side }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      const field = document.createElement('textarea');
      field.value = account.accountNumber;
      field.readOnly = true;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.querySelector('.lv2-gift-sheet [role="dialog"]')?.appendChild(field);
      try {
        field.select();
        if (document.execCommand('copy')) {
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), 1800);
        }
      } finally { field.remove(); }
    }
  };
  return <div className={`lv2-gift-account lv2-gift-${side}`}>
    <p className="lv2-gift-label">{label}</p>
    <div className="lv2-gift-qr"><img src={account.qrUrl} alt={`QR ${label}`} /></div>
    <p className="lv2-gift-holder">{account.accountHolder}</p><p className="lv2-gift-bank">{account.bankName}</p><p className="lv2-gift-number">{account.accountNumber}</p>
    <button onClick={copy}>{copied ? 'Đã sao chép' : 'Sao chép số TK'}</button>
  </div>;
}

function WishForm({ onSaved }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);
  const submit = async event => {
    event.preventDefault();
    if (pending || !name.trim() || !message.trim()) return;
    setPending(true); setStatus('');
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'wish', name: name.trim(), message: message.trim(), relation: 'Bạn bè thân thiết', emoji: '🥂' }) });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.message || 'Không thể xử lý yêu cầu.');
      if (result.sheet !== 'Sổ Lưu Bút' || !Number.isInteger(result.row)) throw new Error('Chưa xác nhận được dòng lưu lời chúc.');
      setError(false); setStatus('Đã gửi lời chúc.'); setName(''); setMessage(''); onSaved();
    } catch (failure) { setError(true); setStatus(failure.message || 'Không thể xử lý yêu cầu.'); }
    finally { setPending(false); }
  };
  return <form className="lv2-wish-form" onSubmit={submit}>
    <input aria-label="Tên của bạn" placeholder="Tên của bạn" value={name} onChange={e => setName(e.target.value)} required />
    <textarea aria-label="Lời chúc của bạn (tối đa 200 ký tự)" placeholder="Lời chúc của bạn (tối đa 200 ký tự)" rows={2} maxLength={200} value={message} onChange={e => setMessage(e.target.value)} required />
    <p className="lv2-wish-length">{message.length}/200</p>
    {status && <p role={error ? 'alert' : 'status'} className={error ? 'lv2-wish-error' : 'lv2-wish-success'}>{status}</p>}
    <button type="submit" disabled={pending}><Send />Gửi Lời Chúc</button>
  </form>;
}

function ScrollingWishes({ wishes }) {
  if (!wishes.length) return null;
  const visible = wishes.slice(0, 50);
  const duration = Math.max(12, visible.length * 4);

  return <div className="lv2-floating-wishes" aria-hidden="true">
    <div className="lv2-wish-marquee" style={{ animationDuration: `${duration}s` }}>
      {[0, 1].map(copy => <div className="lv2-wish-group" key={copy}>
        {visible.map((wish, index) => <div className="lv2-floating-wish" key={wish.id || `${index}-${wish.name}`}>
          <strong>{wish.name}: </strong>{wish.message}
        </div>)}
      </div>)}
    </div>
  </div>;
}

export default function LoveWeddingV2Controls({ interaction, giftOpen, onCloseGift }) {
  const { wishes, wishOpen, setWishOpen, refresh } = interaction;
  const [collapsed, setCollapsed] = useState(false);
  const [reaction, setReaction] = useState({ liked: false, count: 0 });
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState(false);
  const [hearts, setHearts] = useState([]);
  const heartTimer = useRef(null);
  useEffect(() => () => clearTimeout(heartTimer.current), []);
  useEffect(() => {
    const controller = new AbortController();
    if (__WEDDING_REACTIONS_BY_IP__) {
      fetch(`${RSVP_CONFIG.apiUrl}?reaction=1`, { signal: controller.signal }).then(r => r.json()).then(data => { if (data.ok && !controller.signal.aborted) setReaction(data); }).catch(() => {});
    } else {
      try { const liked = localStorage.getItem('cl2-liked') === '1'; setReaction({ liked, count: Number(liked) }); } catch {}
    }
    return () => controller.abort();
  }, []);
  const like = async () => {
    setHearts(Array.from({ length: 5 }, (_, i) => ({ id: `${Date.now()}-${i}`, x: (i - 2) * 12 })));
    clearTimeout(heartTimer.current); heartTimer.current = setTimeout(() => setHearts([]), 1600);
    if (reaction.liked || liking) return;
    setLiking(true); setLikeError(false);
    try {
      if (__WEDDING_REACTIONS_BY_IP__) {
        const response = await fetch(`${RSVP_CONFIG.apiUrl}?reaction=1`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
        const data = await response.json();
        if (!response.ok || !data.ok || !data.liked) throw new Error();
        setReaction(data);
      } else {
        try { localStorage.setItem('cl2-liked', '1'); } catch {}
        setReaction({ liked: true, count: reaction.count + 1 });
      }
    } catch { setLikeError(true); }
    finally { setLiking(false); }
  };
  const closeWish = useCallback(() => setWishOpen(false), [setWishOpen]);
  return <>
    <div className="lv2-ui lv2-toolbar-position"><div className="lv2-toolbar-inner">
      {!collapsed && <>
        <ScrollingWishes wishes={wishes} />
        <div className="lv2-toolbar-row"><button className="lv2-toolbar-compose" onClick={() => setWishOpen(true)}><span>Gửi lời chúc...</span><MessageCircle /></button>
          <div className="lv2-heart-wrap"><div className="lv2-heart-flight" aria-hidden="true">{hearts.map(heart => <Heart key={heart.id} style={{ '--heart-x': `${heart.x}px` }} />)}</div><button className={`lv2-toolbar-heart${reaction.liked ? ' is-liked' : ''}`} aria-label="Thả tim" aria-pressed={reaction.liked} onClick={like} disabled={liking}><Heart /><span>{reaction.count}</span></button></div>
          <button className="lv2-toolbar-hide" aria-label="Ẩn thanh lời chúc" onClick={() => setCollapsed(true)}><X /></button>
        </div>
        {likeError && <p className="lv2-like-error" role="alert">Không thể xử lý yêu cầu.</p>}
      </>}
      {collapsed && <button className="lv2-toolbar-show" aria-label="Mở thanh công cụ" onClick={() => setCollapsed(false)}><MessageCircle /></button>}
    </div></div>
    <V2Sheet open={wishOpen} onClose={closeWish} label="Lời chúc" className="lv2-wish-sheet"><div className="lv2-wish-body"><header><h3>Lời chúc</h3><button aria-label="Đóng" onClick={closeWish}><X /></button></header><WishForm onSaved={refresh} /></div></V2Sheet>
    <V2Sheet open={giftOpen} onClose={onCloseGift} label={giftProps.modalTitle} className="lv2-gift-sheet"><button className="lv2-sheet-close" aria-label="Đóng" onClick={onCloseGift}><X /></button><div className="lv2-gift-body"><h2>{giftProps.modalTitle}</h2><p className="lv2-gift-subtitle">{giftProps.modalSubtitle}</p><div className="lv2-gift-accounts"><GiftAccount side="groom" label="Chú rể" account={GIFT_CONFIG.groom} /><GiftAccount side="bride" label="Cô dâu" account={GIFT_CONFIG.bride} /></div></div><footer><button onClick={onCloseGift}>Đóng</button></footer></V2Sheet>
  </>;
}
