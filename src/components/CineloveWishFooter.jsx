import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Sheet } from './CineloveGiftSheet';
import photos from './cinelovePhotos.json';
import { RSVP_CONFIG } from '../config';

const LIKE_KEY = 'cl2-liked';
const readLiked = () => { try { return window.localStorage.getItem(LIKE_KEY) === '1'; } catch { return false; } };

function WishSheet({ onClose, onSaved }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const [note, setNote] = useState('');
  const submit = async event => {
    event.preventDefault();
    if (!name.trim() || !message.trim()) { setStatus('error'); setNote('Vui lòng nhập tên và lời chúc của bạn.'); return; }
    setStatus('sending');
    setNote('');
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'wish', name: name.trim(), relation: RSVP_CONFIG.relations[0], message: message.trim(), emoji: '💖' }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || `Máy chủ phản hồi mã lỗi HTTP ${response.status}. Vui lòng thử lại sau!`);
      if (data?.ok !== true) throw new Error(data?.message || 'Chưa xác nhận được lời chúc đã lưu.');
      setStatus('ok');
      setNote('Đã gửi lời chúc. Lời chúc sẽ hiển thị sau khi được duyệt.');
      setName('');
      setMessage('');
      onSaved();
    } catch (failure) {
      setStatus('error');
      setNote(failure.message || 'Không thể gửi lời chúc. Vui lòng thử lại!');
    }
  };
  return <Sheet label="Gửi lời chúc" onClose={onClose} className="cl2-wish-sheet">
    <svg className="cl2-wish-bubble-art" viewBox="0 0 74 62" aria-hidden="true">
      <path d="M10 6h54a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8H36L20 60V50h-10a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8Z" fill="#ff7b93" />
      <path d="M37 40S22 31 22 21a8 8 0 0 1 15-3.500A8 8 0 0 1 52 21c0 10-15 19-15 19Z" fill="#fff" />
    </svg>
    <h2>Lời chúc</h2>
    <form onSubmit={submit} noValidate>
      <input type="text" name="wish-name" placeholder="Tên của bạn" value={name} onChange={event => setName(event.target.value)} maxLength={60} autoComplete="name" aria-label="Tên của bạn" />
      <textarea name="wish-message" placeholder="Lời chúc của bạn" value={message} onChange={event => setMessage(event.target.value)} maxLength={500} aria-label="Lời chúc của bạn" />
      {note && <p className={`cl2-sheet-note ${status === 'error' ? 'is-error' : 'is-ok'}`} role={status === 'error' ? 'alert' : 'status'}>{note}</p>}
      <button type="submit" className="cl2-wish-submit" disabled={status === 'sending'}>{status === 'sending' ? 'Đang gửi...' : 'Gửi Lời Chúc'}</button>
    </form>
  </Sheet>;
}

export default function CineloveWishFooter({ onOpenGift }) {
  const [wishes, setWishes] = useState([]);
  const [wishOpen, setWishOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [liked, setLiked] = useState(readLiked);
  const controller = useRef(null);
  const loadWishes = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, { signal: request.signal });
      const data = await response.json();
      if (!response.ok || data.ok !== true || !Array.isArray(data.wishes)) return;
      setWishes(data.wishes.filter(wish => wish.name && wish.message).slice(0, 50));
    } catch { /* the marquee simply stays empty when wishes cannot be loaded */ }
  }, []);
  useEffect(() => {
    loadWishes();
    const interval = window.setInterval(loadWishes, 60000);
    return () => { controller.current?.abort(); window.clearInterval(interval); };
  }, [loadWishes]);
  const like = () => {
    const next = !liked;
    setLiked(next);
    try { window.localStorage.setItem(LIKE_KEY, next ? '1' : '0'); } catch { /* per-visitor convenience only */ }
  };
  return <>
    {wishes.length > 0 && <div className={`cl2-blessings${collapsed ? ' is-hidden' : ''}`} aria-label="Lời chúc từ khách mời">
      <div className="cl2-blessing-track" style={{ '--cl2-blessing-duration': `${Math.max(12, wishes.length * 4)}s` }}>
        {[0, 1].map(copy => <div className="cl2-blessing-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
          {wishes.map((wish, index) => <div className="cl2-blessing" key={wish.id || `${index}-${wish.name}`}><strong>{wish.name}</strong>: {wish.message}</div>)}
        </div>)}
      </div>
    </div>}
    <div className={`cl2-toolbar${collapsed ? ' is-hidden' : ''}`}>
      <button type="button" className="cl2-compose" onClick={() => setWishOpen(true)}><span>Gửi lời chúc...</span><img src="/assets/cl2/message.39d946df.png" alt="" /></button>
      <div className="cl2-toolbar-actions">
        <button type="button" className="cl2-round" onClick={onOpenGift} aria-label="Gửi quà mừng cưới"><img src="/assets/cl2/gift-box.7c16c184.png" alt="" /></button>
        <button type="button" className={`cl2-round${liked ? ' is-liked' : ''}`} onClick={like} aria-label={liked ? 'Bỏ thích thiệp' : 'Thích thiệp'} aria-pressed={liked}>
          <img src="/assets/cl2/like.b9cae076.png" alt="" />
          {liked && <span className="cl2-count">1</span>}
        </button>
      </div>
    </div>
    <button type="button" className={`cl2-toggle${collapsed ? ' is-collapsed' : ''}`} onClick={() => setCollapsed(value => !value)} aria-label={collapsed ? 'Mở thanh công cụ' : 'Đóng thanh công cụ'} aria-expanded={!collapsed}>
      <span className="cl2-toggle-pill"><img className="cl2-toggle-thumb" src={photos.C9Z1NCcZHb.src} alt="" /></span>
      {!collapsed && <svg className="cl2-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>}
    </button>
    {wishOpen && <WishSheet onClose={() => setWishOpen(false)} onSaved={loadWishes} />}
  </>;
}
