import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Modal } from '@heroui/react';
import Guestbook from './Guestbook';
import photos from './cinelovePhotos.json';
import { RSVP_CONFIG } from '../config';

const LIKE_KEY = 'cl2-liked';
const readLiked = () => { try { return window.localStorage.getItem(LIKE_KEY) === '1'; } catch { return false; } };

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
    <Modal isOpen={wishOpen} onOpenChange={setWishOpen}>
      <Modal.Backdrop className="cl2-wish-backdrop bg-black/30" isDismissable>
        <Modal.Container placement="center" scroll="outside" className="cl2-wish-container !p-3 sm:!p-4">
          <Modal.Dialog aria-label="Gửi lời chúc" data-lenis-prevent className="cl2-wish-dialog w-full max-w-xl bg-white rounded-3xl p-5 sm:p-7 shadow-2xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain">
            <Modal.CloseTrigger aria-label="Đóng form lời chúc" className="absolute top-3 right-3 p-2 rounded-full hover:bg-black/5 text-[#8B0000]"><X size={20} /></Modal.CloseTrigger>
            <h2 className="font-serif text-3xl text-[#8B0000] font-normal mb-2">Gửi lời chúc</h2>
            <p className="text-sm text-[#79515C] leading-6 mb-5">Gửi đôi lời yêu thương đến cô dâu và chú rể.</p>
            <Guestbook formOnly onWishSaved={loadWishes} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  </>;
}
